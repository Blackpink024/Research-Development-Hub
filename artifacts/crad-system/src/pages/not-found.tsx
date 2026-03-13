import { AlertCircle } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-full flex items-center justify-center py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full text-center space-y-8">
        <div className="flex justify-center">
          <div className="p-4 bg-red-100 rounded-full">
            <AlertCircle className="h-12 w-12 text-red-600" />
          </div>
        </div>
        <div>
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">
            404 - Page Not Found
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            The page you are looking for doesn't exist or has been moved.
          </p>
        </div>
        <div>
          <Link href="/">
            <Button className="w-full justify-center">
              Return to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
