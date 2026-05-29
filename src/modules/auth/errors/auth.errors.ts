export class UserNotFoundError extends Error {
  constructor(username: string) {
    super(`User "${username}" not found`);
  }
}

export class InvalidCredentialsError extends Error {
  constructor() {
    super('Invalid credentials provided');
  }
}

export class GenericAuthError extends Error {
  constructor() {
    super('There was an error during the authentication operation');
  }
}
