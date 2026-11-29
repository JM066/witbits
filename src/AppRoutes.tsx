import { lazy, Suspense, type ReactNode } from "react";
import { Routes, Route } from "react-router";
import App from "./App";
import Layout from "@/components/views/Layout";

const Login = lazy(() => import("./pages/Login"));
const SignUp = lazy(() => import("./pages/SignUp"));

const lazyPage = (page: ReactNode) => (
  <Suspense fallback={null}>{page}</Suspense>
);

const AppRoutes = () => (
  <Routes>
    <Route element={<Layout />}>
      <Route path="/" element={<App />} />
      <Route path="/login" element={lazyPage(<Login />)} />
      <Route path="/signup" element={lazyPage(<SignUp />)} />
    </Route>
  </Routes>
);

export default AppRoutes;
