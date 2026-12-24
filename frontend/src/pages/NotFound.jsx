import ErrorPage from "../components/common/ErrorPage";

// The catch-all route: any address that doesn't match a page.
export default function NotFound() {
  return (
    <ErrorPage
      status="404"
      icon="search_off"
      title="Page not found"
      message="The page you're looking for doesn't exist or has been moved. Check the address and try again."
    />
  );
}
