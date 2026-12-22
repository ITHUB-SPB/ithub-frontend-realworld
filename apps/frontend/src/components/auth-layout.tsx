import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Typography } from "@repo/ui";

export function AuthLayout({ signup, children }: { signup?: boolean; children: ReactNode }) {
  return (
    <div className="auth-page">
      <div className="container page">
        <div className="row">
          <div className="col-md-6 offset-md-3 col-xs-12">
            <div className="text-xs-center">
              <Typography variant="h1" text={signup ? "Sign up" : "Sign in"} />
              <p>
                <Link to={signup ? "/login" : "/register"}>
                  {signup ? "Have an account?" : "Need an account?"}
                </Link>
              </p>
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
