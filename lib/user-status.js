export const USER_STATUS = {
  PENDING: "pending",
  APPROVED: "approved",
};

export function getUserStatus(user) {
  return user?.status || USER_STATUS.PENDING;
}

export function isUserApproved(user) {
  return getUserStatus(user) === USER_STATUS.APPROVED;
}
