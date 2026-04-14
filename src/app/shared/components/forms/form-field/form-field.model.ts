export type ErrorEntry = {
  key: string;
  translateKey?: string;
  translateParams?: Record<string, string | number>;
  message?: string;
};
