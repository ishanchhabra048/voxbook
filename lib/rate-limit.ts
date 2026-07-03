interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

const stores: { [endpoint: string]: RateLimitStore } = {};

export function rateLimit(userId: string, endpoint: string, limit: number, windowMs: number): { success: boolean; limit: number; remaining: number; resetTime: number } {
  if (!stores[endpoint]) {
    stores[endpoint] = {};
  }

  const store = stores[endpoint];
  const now = Date.now();

  if (!store[userId]) {
    store[userId] = {
      count: 1,
      resetTime: now + windowMs,
    };
    return {
      success: true,
      limit,
      remaining: limit - 1,
      resetTime: store[userId].resetTime,
    };
  }

  const userRecord = store[userId];

  if (now > userRecord.resetTime) {
    userRecord.count = 1;
    userRecord.resetTime = now + windowMs;
    return {
      success: true,
      limit,
      remaining: limit - 1,
      resetTime: userRecord.resetTime,
    };
  }

  if (userRecord.count >= limit) {
    return {
      success: false,
      limit,
      remaining: 0,
      resetTime: userRecord.resetTime,
    };
  }

  userRecord.count += 1;
  return {
    success: true,
    limit,
    remaining: limit - userRecord.count,
    resetTime: userRecord.resetTime,
  };
}
