// import bankImage from "../../assets/bank.jpg";

export default function BankImageCard() {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200">

      <img
        src={bankImage}
        alt="bank"
        className="h-60 w-full object-cover"
      />

    </div>
  );
}