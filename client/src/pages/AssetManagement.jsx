import { useDispatch, useSelector } from "react-redux";
import Header from "../components/AssetManagment/Header";
import StatsCards from "../components/AssetManagment/StatsCard";
import AssetTable from "../components/AssetManagment/Table";
import { useEffect } from "react";
import { readAsset } from "../redux/slices/Asset/assetThunk";
export default function AssetManagement() {

    const dispatch=useDispatch()
    const assets=useSelector((state)=>state.asset.assets)

    useEffect(()=>{
        dispatch(readAsset())
    },[])
    useEffect(()=>{
        console.log(assets,"heyy");
        
    },[assets])
    return (
        <div>
            <Header/>
            <StatsCards data={assets} />
            <AssetTable assets={assets} />
        </div>
    )
}
