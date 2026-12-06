import { Lock } from "lucide-react";
import { LoginForm } from "@/components/login-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

// URL: /login (not linked for visitors; the owner opens it directly)
export default function LoginPage() {
  return (
    <Card className="mx-auto max-w-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <Lock className="size-5" />
          Owner login
        </CardTitle>
        <CardDescription>
          Enter the password to add, edit and delete entries.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <LoginForm />
      </CardContent>
    </Card>
  );
}
