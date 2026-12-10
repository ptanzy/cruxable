export type ActivityCodec<T>={fresh:()=>T;encode:(value:T)=>unknown;restore:(raw:unknown)=>T;finished:(value:T)=>boolean};
