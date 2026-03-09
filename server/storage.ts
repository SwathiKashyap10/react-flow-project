export interface IStorage {
  // Empty storage interface as this is a frontend-only application
}

export class MemStorage implements IStorage {
  constructor() {}
}

export const storage = new MemStorage();
