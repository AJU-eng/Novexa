export default function JobDetailItem({
    label,
    value,
    vertical=false,
    blue=false
}) {

    if(vertical){

        return(

            <div>

                <p className="text-[11px] uppercase tracking-widest text-slate-500">

                    {label}

                </p>

                <p className="mt-1 text-base font-medium text-slate-900 leading-6">

                    {value}

                </p>

            </div>

        )

    }

    return(

        <div className="py-4 flex justify-between items-center">

            <p className="text-[11px] uppercase tracking-widest text-slate-500">

                {label}

            </p>

            <p className={`font-semibold ${blue ? "text-blue-700":"text-slate-900"}`}>

                {value}

            </p>

        </div>

    )

}