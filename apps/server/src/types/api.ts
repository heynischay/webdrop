export type ApiError = {
    success:boolean
    message:string
    fieldErrors?:{}
}


export type ApiResponse<T> = {
    success:boolean,
    message:string,
    data:T
}