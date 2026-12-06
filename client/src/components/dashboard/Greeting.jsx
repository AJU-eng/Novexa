import { useSelector } from "react-redux";

export default function Greeting() {
  const user_name=useSelector((state)=>state.auth.user.data)
  console.log(user_name);
  
  const today = new Date();

  

  const date = today.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const hour = today.getHours();

  let greeting = "Good Morning";

  if (hour >= 12 && hour < 17) greeting = "Good Afternoon";

  if (hour >= 17) greeting = "Good Evening";

  return (

    <div className="flex items-center justify-between">

      <div>

        <h1 className="text-4xl font-bold text-slate-900">
          {greeting}, {user_name?.FName} 👋
        </h1>

        <p className="text-gray-500 mt-2 text-lg">
          {date}
        </p>

      </div>

    </div>

  );
}