#!/usr/bin/env node
import "source-map-support/register";
import * as cdk from "aws-cdk-lib";
import * as s3 from "aws-cdk-lib/aws-s3";
import * as s3deploy from "aws-cdk-lib/aws-s3-deployment";
import * as lambda from "aws-cdk-lib/aws-lambda";
import * as apigatewayv2 from "aws-cdk-lib/aws-apigatewayv2";
import * as apigatewayv2Integrations from "aws-cdk-lib/aws-apigatewayv2-integrations";
import * as cloudfront from "aws-cdk-lib/aws-cloudfront";
import * as cloudfrontOrigins from "aws-cdk-lib/aws-cloudfront-origins";
import * as iam from "aws-cdk-lib/aws-iam";
import { Construct } from "constructs";
import * as path from "path";

class WorkoutTrackerStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // ---- S3: Data bucket (private, stores JSON user data) ----
    const dataBucket = new s3.Bucket(this, "DataBucket", {
      bucketName: cdk.PhysicalName.GENERATE_IF_NEEDED,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
    });

    // ---- S3: Site bucket (holds built React app) ----
    const siteBucket = new s3.Bucket(this, "SiteBucket", {
      bucketName: cdk.PhysicalName.GENERATE_IF_NEEDED,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
    });

    // ---- Lambda: API handler ----
    const apiHandler = new lambda.Function(this, "ApiHandler", {
      runtime: lambda.Runtime.NODEJS_20_X,
      handler: "index.handler",
      code: lambda.Code.fromAsset(path.join(__dirname, "lambda")),
      memorySize: 512,
      timeout: cdk.Duration.seconds(30),
      environment: {
        DATA_BUCKET: dataBucket.bucketName,
        AI_PROVIDER: this.node.tryGetContext("aiProvider") || "claude",
        ANTHROPIC_API_KEY: this.node.tryGetContext("anthropicKey") || "",
        OPENAI_API_KEY: this.node.tryGetContext("openaiKey") || "",
        CHAT_API_TOKEN: this.node.tryGetContext("chatToken") || "",
      },
    });

    dataBucket.grantReadWrite(apiHandler);

    // ---- API Gateway (HTTP API) ----
    const httpApi = new apigatewayv2.HttpApi(this, "HttpApi", {
      apiName: "WorkoutTrackerApi",
      corsPreflight: {
        allowOrigins: ["*"],
        allowMethods: [
          apigatewayv2.CorsHttpMethod.GET,
          apigatewayv2.CorsHttpMethod.PUT,
          apigatewayv2.CorsHttpMethod.POST,
          apigatewayv2.CorsHttpMethod.OPTIONS,
        ],
        allowHeaders: ["Content-Type", "X-Chat-Token"],
      },
    });

    const lambdaIntegration = new apigatewayv2Integrations.HttpLambdaIntegration(
      "LambdaIntegration",
      apiHandler
    );

    // Routes
    httpApi.addRoutes({ path: "/users", methods: [apigatewayv2.HttpMethod.GET], integration: lambdaIntegration });
    httpApi.addRoutes({ path: "/users/{userId}/plan", methods: [apigatewayv2.HttpMethod.GET], integration: lambdaIntegration });
    httpApi.addRoutes({ path: "/users/{userId}/meta", methods: [apigatewayv2.HttpMethod.GET, apigatewayv2.HttpMethod.PUT], integration: lambdaIntegration });
    httpApi.addRoutes({ path: "/users/{userId}/weeks/{weekNum}", methods: [apigatewayv2.HttpMethod.GET, apigatewayv2.HttpMethod.PUT], integration: lambdaIntegration });
    httpApi.addRoutes({ path: "/users/{userId}/weeks", methods: [apigatewayv2.HttpMethod.GET], integration: lambdaIntegration });
    httpApi.addRoutes({ path: "/users/{userId}/chat", methods: [apigatewayv2.HttpMethod.POST], integration: lambdaIntegration });
    httpApi.addRoutes({ path: "/users/{userId}/custom-plans", methods: [apigatewayv2.HttpMethod.GET], integration: lambdaIntegration });

    // ---- CloudFront ----
    const originAccessIdentity = new cloudfront.OriginAccessIdentity(this, "OAI");
    siteBucket.grantRead(originAccessIdentity);

    // CloudFront Function to strip /api prefix before forwarding to API Gateway
    const stripApiPrefix = new cloudfront.Function(this, "StripApiPrefix", {
      code: cloudfront.FunctionCode.fromInline(`
        function handler(event) {
          var request = event.request;
          request.uri = request.uri.replace(/^\\/api/, '');
          if (request.uri === '') request.uri = '/';
          return request;
        }
      `),
    });

    const distribution = new cloudfront.Distribution(this, "Distribution", {
      defaultRootObject: "index.html",
      defaultBehavior: {
        origin: new cloudfrontOrigins.S3Origin(siteBucket, { originAccessIdentity }),
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        cachePolicy: cloudfront.CachePolicy.CACHING_OPTIMIZED,
      },
      additionalBehaviors: {
        "/api/*": {
          origin: new cloudfrontOrigins.HttpOrigin(
            `${httpApi.httpApiId}.execute-api.${this.region}.amazonaws.com`
          ),
          viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.HTTPS_ONLY,
          allowedMethods: cloudfront.AllowedMethods.ALLOW_ALL,
          cachePolicy: cloudfront.CachePolicy.CACHING_DISABLED,
          originRequestPolicy: cloudfront.OriginRequestPolicy.ALL_VIEWER_EXCEPT_HOST_HEADER,
          functionAssociations: [
            {
              function: stripApiPrefix,
              eventType: cloudfront.FunctionEventType.VIEWER_REQUEST,
            },
          ],
        },
      },
      errorResponses: [
        {
          httpStatus: 403,
          responseHttpStatus: 200,
          responsePagePath: "/index.html",
          ttl: cdk.Duration.seconds(0),
        },
        {
          httpStatus: 404,
          responseHttpStatus: 200,
          responsePagePath: "/index.html",
          ttl: cdk.Duration.seconds(0),
        },
      ],
    });

    // ---- Deploy site to S3 ----
    new s3deploy.BucketDeployment(this, "DeploySite", {
      sources: [s3deploy.Source.asset(path.join(__dirname, "..", "dist"))],
      destinationBucket: siteBucket,
      distribution,
      distributionPaths: ["/*"],
    });

    // ---- Seed initial data ----
    new s3deploy.BucketDeployment(this, "SeedData", {
      sources: [s3deploy.Source.asset(path.join(__dirname, "seed-data"))],
      destinationBucket: dataBucket,
      prune: false, // Don't delete existing data!
    });

    // ---- Outputs ----
    new cdk.CfnOutput(this, "SiteUrl", {
      value: `https://${distribution.distributionDomainName}`,
      description: "Workout Tracker URL",
    });

    new cdk.CfnOutput(this, "ApiUrl", {
      value: httpApi.apiEndpoint,
      description: "API Gateway endpoint",
    });

    new cdk.CfnOutput(this, "DataBucketName", {
      value: dataBucket.bucketName,
      description: "S3 bucket for workout data",
    });
  }
}

const app = new cdk.App();
new WorkoutTrackerStack(app, "WorkoutTrackerStack", {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION || "us-east-1",
  },
});
