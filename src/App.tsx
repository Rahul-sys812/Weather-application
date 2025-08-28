import { SignedIn, SignedOut, SignInButton, SignUpButton, UserButton, useUser } from "@clerk/clerk-react";
import WeatherDashboard from "./Components/WeatherDashboard";

export default function App() {
  const { user } = useUser();

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col items-center justify-start font-sans bg-gradient-to-br from-blue-200 via-purple-200 to-pink-200">
      
      {/* Animated clouds */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="cloud cloud1"></div>
        <div className="cloud cloud2"></div>
        <div className="cloud cloud3"></div>
      </div>

      {/* Logged Out */}
      <SignedOut>
        <div className="z-10 text-center mt-20 space-y-4 animate-fade-in">
          <h1 className="text-5xl font-bold text-gray-700 drop-shadow-lg">Weather App 🌤️</h1>
          <p className="text-gray-600 text-lg">Login to see your personalized weather info</p>
          <div className="flex gap-4 justify-center mt-6">
            <SignInButton>
              <button className="px-6 py-3 bg-blue-500 text-white rounded-xl shadow-lg hover:bg-blue-600 transition-all">
                Login
              </button>
            </SignInButton>
            <SignUpButton>
              <button className="px-6 py-3 bg-white text-blue-500 border border-blue-500 rounded-xl shadow-lg hover:bg-blue-50 transition-all">
                Sign Up
              </button>
            </SignUpButton>
          </div>
        </div>
      </SignedOut>

      {/* Logged In */}
      <SignedIn>
        <div className="z-10 w-full max-w-3xl space-y-6 mt-10">
          {user && (
            <div className="p-6 bg-white/90 backdrop-blur-md rounded-3xl shadow-2xl flex items-center justify-between animate-slide-down">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Hello, {user.fullName || user.firstName}</h2>
                <p className="text-gray-500">{user.primaryEmailAddress?.emailAddress}</p>
              </div>
              <UserButton />
            </div>
          )}
          <WeatherDashboard />
        </div>
      </SignedIn>
    </div>
  );
}






