import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider } from "./contexts/AuthContext";
import BottomNav from "./components/BottomNav";

// Pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import CheckInList from "./pages/CheckIn";
import CheckInDetail from "./pages/CheckInDetail";
import CreateCheckIn from "./pages/CreateCheckIn";
import Tasks from "./pages/Tasks";
import TaskDetail from "./pages/TaskDetail";
import Square from "./pages/Square";
import SquareDetail from "./pages/SquareDetail";
import Shop from "./pages/Shop";
import ShopDetail from "./pages/ShopDetail";
import ShopOrders from "./pages/ShopOrders";
import Profile from "./pages/Profile";

// 需要显示底部导航的路由
const BOTTOM_NAV_ROUTES = ["/", "/checkin", "/tasks", "/square", "/shop", "/profile"];

function Router() {
  const [location] = useLocation();
  const showBottomNav = BOTTOM_NAV_ROUTES.some((r) =>
    r === "/" ? location === "/" : location.startsWith(r)
  ) && location !== "/login";

  return (
    <div className="app-shell">
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/login" component={Login} />
        <Route path="/checkin/create" component={CreateCheckIn} />
        <Route path="/checkin/:id" component={CheckInDetail} />
        <Route path="/checkin" component={CheckInList} />
        <Route path="/tasks/:id" component={TaskDetail} />
        <Route path="/tasks" component={Tasks} />
        <Route path="/square/:id" component={SquareDetail} />
        <Route path="/square" component={Square} />
        <Route path="/shop/orders" component={ShopOrders} />
        <Route path="/shop/:id" component={ShopDetail} />
        <Route path="/shop" component={Shop} />
        <Route path="/profile" component={Profile} />
        <Route path="/404" component={NotFound} />
        <Route component={NotFound} />
      </Switch>
      {showBottomNav && <BottomNav />}
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <AuthProvider>
          <TooltipProvider>
            <Toaster position="top-center" richColors />
            <Router />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
