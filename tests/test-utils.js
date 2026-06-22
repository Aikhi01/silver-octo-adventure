export function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(`${message}: expected ${expected}, got ${actual}`);
  }
}

export function assertTrue(value, message) {
  if (!value) {
    throw new Error(message || 'expected true');
  }
}

export function assertApprox(actual, expected, epsilon = 1e-6, message) {
  if (Math.abs(actual - expected) > epsilon) {
    throw new Error(`${message}: expected ~${expected}, got ${actual}`);
  }
}

export function assertThrows(fn, expectedType, expectedMessage) {
  try {
    fn();
    throw new Error(`expected ${expectedType.name} to be thrown`);
  } catch (e) {
    if (!(e instanceof expectedType)) {
      throw new Error(`expected ${expectedType.name}, got ${e.constructor.name}`);
    }
    if (expectedMessage && !e.message.includes(expectedMessage)) {
      throw new Error(`expected message to include "${expectedMessage}", got "${e.message}"`);
    }
  }
}
