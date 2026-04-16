import { Layout } from "@/components/layout/Layout";
import { Route, Switch } from "wouter";
import Dashboard from "./pages/Dashboard";
import Chat from "./pages/Chat";
import History from "./pages/History";
import Schemes from "./pages/Schemes";
import Ambulance from "./pages/Ambulance";
import Insights from "./pages/Insights";
import Report from "./pages/Report";
import NotFound from "./pages/not-found";

export function AppRouter() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/chat" component={Chat} />
        <Route path="/history" component={History} />
        <Route path="/schemes" component={Schemes} />
        <Route path="/ambulance" component={Ambulance} />
        <Route path="/insights" component={Insights} />
        <Route path="/report" component={Report} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}