export class ProductNotFoundError extends Error {
  constructor(id: number) {
    super(`The product with id ${id} cannot be found`);
  }
}

export class DuplicatedProductError extends Error {
  constructor() {
    super('A product with the same productToken already exists');
  }
}

export class GenericProductError extends Error {
  constructor() {
    super('There was an error during the operation');
  }
}
