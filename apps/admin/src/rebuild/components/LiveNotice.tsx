export function LiveNotice({loading,error,retry,note}:{loading:boolean;error:string;retry:()=>void;note?:string}) {
  return <p role={error?"alert":"status"} className="mb-4 text-xs text-gray-500">
    {loading?"Loading live records…":error?<>Unable to load records: {error} <button type="button" onClick={retry} className="text-purple-700 underline">Retry</button></>:"Live data · "+(note || "Unavailable fields are not estimated.")}
  </p>;
}
