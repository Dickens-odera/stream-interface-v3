import { Loader } from "lucide-react";

export default function StreamLoader(){
    return (
        <>
            <div className="text-center py-12">
                <Loader className="w-12 h-12 text-primary mx-auto mb-4 animate-spin" />
                <h3 className="text-lg font-semibold text-foreground mb-2">Loading...</h3>
                <p className="text-muted-foreground">Hang in tight, fetching your streams.</p>
            </div>     
        </>
    )
}