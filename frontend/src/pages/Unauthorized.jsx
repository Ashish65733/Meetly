import { Link } from "react-router-dom";
import ErrorPage, { errorPrimaryBtn } from "../components/common/ErrorPage";
import Icon from "../components/common/Icon";
import { useAuth } from "../hooks/useAuth";

// /401: "you need to be signed in (or allowed) to see this".
export default function Unauthorized() {
  const { isAuthenticated } = useAuth();

  return (
    <ErrorPage
      status="401"
      icon="lock"
      title="Unauthorized"
      message={
        isAuthenticated
          ? "You don't have permission to view this page."
          : "You need to sign in to view this page."
      }>
      {!isAuthenticated && (
        <Link to="/auth" className={errorPrimaryBtn}>
          <Icon name="login" size={20} />
          Sign in
        </Link>
      )}
    </ErrorPage>
  );
}
