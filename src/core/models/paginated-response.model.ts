export interface IPaginatedResponse<TResult> {
  rows: TResult[];
  count: number;
}
