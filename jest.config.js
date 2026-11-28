module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/__tests__'],
  testMatch: ['**/__tests__/**/*.test.ts'],
  moduleNameMapper: {
    '^@domain/(.*)$': '<rootDir>/src/domain/$1',
    '^@aplikasi/(.*)$': '<rootDir>/src/aplikasi/$1',
    '^@infrastruktur/(.*)$': '<rootDir>/src/infrastruktur/$1',
    '^@presentasi/(.*)$': '<rootDir>/src/presentasi/$1'
  },
  collectCoverageFrom: [
    'src/domain/**/*.ts',
    'src/aplikasi/**/*.ts',
    'src/infrastruktur/**/*.ts',
    '!src/**/*.d.ts'
  ]
};
