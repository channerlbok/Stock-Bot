import { ReactElement, useState, useContext } from 'react';
import {
  createBrowserRouter,
  RouterProvider,
  Link,
  NavLink,
  useLocation,
  Outlet,
  useOutletContext,
} from 'react-router-dom';
import { UserState, UserContext } from './UserContext';
import styles from './main.module.css';
import Home from './home';
import Login from './login';
import Stocks from './stocks';
import Account from './account';
import MyPortfolio from './my_portfolio';
const emptyUserImage = '/no-profile-picture-15257_128.png';
import CreateUser from './createUser';

// 1. Shared Layout Component with a Navigation Bar
function Layout() {
  const [userData, setUserData] = useState<UserState>({
    userName: '',
    userEmail: '',
    userImage: emptyUserImage,
    userPortfolio: null,
  });

  return (
    <div className={styles.shell}>
      <nav className={styles.navigation} aria-label="Main navigation">
        <Link to="/" className={styles.brand}>
          <h1>StockPile</h1>
        </Link>
        <UserContext value={userData}>
          <StockLink />
          <MyPortfolioLink />
          <LoginLInk />
        </UserContext>
      </nav>
      <main className={styles.container}>
        {/* The Outlet component dynamically renders the active child route */}
        <Outlet context={{ userData, setUserData }} />
      </main>
    </div>
  );
}

// 2. Individual Page Components
function StockLink(): ReactElement {
  const userData = useContext(UserContext);
  if (userData.userName === '') {
    return <h3 className={`${styles.navLink} ${styles.disabledLink}`}>Stocks</h3>;
  } else {
    return (
      <div className={styles.navItem}>
        <NavLink to="/stocks" className={styles.navLink}>
          <h3>Stocks</h3>
        </NavLink>
      </div>
    );
  }
}

function MyPortfolioLink(): ReactElement {
  const userData = useContext(UserContext);
  if (userData.userName === '') {
    return <h3 className={`${styles.navLink} ${styles.disabledLink}`}>My Portfolio</h3>;
  } else {
    return (
      <div className={styles.navItem}>
        <NavLink to="/my-portfolio" className={styles.navLink}>
          <h3>My Portfolio</h3>
        </NavLink>
      </div>
    );
  }
}

function LoginLInk(): ReactElement {
  const userData = useContext(UserContext);
  if (userData.userName === '') {
    return (
      <div className={styles.navItem}>
        <NavLink to="/login" state={userData} className={styles.navLink}>
          <img className={styles.avatar} src={userData.userImage} alt="" />Log in
        </NavLink>
      </div>
    );
  } else {
    return (
      <div className={styles.navItem}>
        <NavLink to="/account" className={styles.navLink}>
          <img className={styles.avatar} src={userData.userImage} alt="" />
          {userData.userName}
        </NavLink>
      </div>
    );
  }
}

function NotFound() {
  return (
    <div style={{ textAlign: 'center', marginTop: '50px' }}>
      <h1>🚫 404 - Page Not Found</h1>
      <p>Sorry, the page you are looking for does not exist.</p>
      <Link to="/">Return to Home</Link>
    </div>
  );
}

// 3. Define the Router and its 4 Main Routes
const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />, // Wraps children with navigation UI
    children: [
      {
        index: true, // Acts as the default view for the "/" path
        element: <Home />,
      },
      {
        path: 'login',
        element: <Login />,
      },
      {
        path: 'account',
        element: <Account />,
      },
      {
        path: 'stocks',
        element: <Stocks />,
      },
      {
        path: 'my-portfolio',
        element: <MyPortfolio />,
      },
      { path: 'createUser', element: <CreateUser /> },
    ],
  },
  {
    path: '*', // Catch-all route for any undefined paths
    element: <NotFound />,
  },
]);

// 4. Main App Entry Point
export default function App() {
  return <RouterProvider router={router} />;
}
