const nextJest = require('next/jest');

const createJestConfig = nextJest({ dir: './' });

/** @type {import('jest').Config} */
module.exports = createJestConfig({
    setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
    testEnvironment: 'jest-environment-jsdom',
    moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/src/$1',
        '^@config/(.*)$': '<rootDir>/config/$1',
    },
    // e2e/ runs under Playwright, which has its own incompatible globals.
    testPathIgnorePatterns: ['<rootDir>/node_modules/', '<rootDir>/.next/', '<rootDir>/e2e/'],
    // Floor, not target: low enough not to nag, high enough to catch a
    // component or route landing without any test at all.
    coverageThreshold: {
        global: { statements: 85, branches: 75, functions: 84, lines: 86 },
    },
});
