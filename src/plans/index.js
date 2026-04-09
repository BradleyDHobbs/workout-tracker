import { BRAD_PLAN } from "./brad";
import { HEATHER_PLAN } from "./sarah";

export const USERS = [
  { id: "brad", name: "Brad", goal: "Fat Loss + Conditioning" },
  { id: "heather", name: "Heather", goal: "Strength Training" },
];

export const PLANS = {
  brad: BRAD_PLAN,
  heather: HEATHER_PLAN,
};

export function getPlanForUser(userId) {
  return PLANS[userId] || BRAD_PLAN;
}

export function getUser(userId) {
  return USERS.find((u) => u.id === userId) || USERS[0];
}
