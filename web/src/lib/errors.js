export class ApiError extends Error {
  constructor(kind) { super(kind); this.kind = kind } // timeout | rate | server | offline | invalid
}
