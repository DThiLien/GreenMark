import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Switch,
  Route,
  Link,
  Redirect,
} from "react-router-dom";
import DetailUserPage from "./DetailUserPage";
import CategoryUser from "./CategoryUser";
import StoreVoucher from "./StoreVoucher";
import AddressUser from "./AddressUser";
import ChangePassword from "../System/User/ChangePassword";
import OrderUser from "./OrderUser";
import MessagePage from "../Message/MessagePage";

function UserHomePage(props) {
  const [user, setUser] = useState({});
  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("userData"));
    setUser(userData);
  }, []);
  return (
    <Router>
      <Switch>
        <Route exact path="/user/messenger">
          <MessagePage />
        </Route>
        <Route
          path="/user"
          render={() => (
            <div className="container mt-5 mb-5">
              <div
                className="user-content-wrapper"
                style={{ display: "flex", gap: 0 }}
              >
                <div style={{ flex: "0 0 260px", maxWidth: 260 }}>
                  <CategoryUser id={user.id} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <Switch>
                    <Route exact path="/user/detail/:id">
                      <DetailUserPage />
                    </Route>
                    <Route exact path="/user/store-voucher/:id">
                      <StoreVoucher id={user.id} />
                    </Route>
                    <Route exact path="/user/address/:id">
                      <AddressUser id={user.id} />
                    </Route>
                    <Route exact path="/user/order/:id">
                      <OrderUser id={user.id} />
                    </Route>
                    <Route exact path="/user/changepassword/:id">
                      <ChangePassword id={user.id} />
                    </Route>
                  </Switch>
                </div>
              </div>
            </div>
          )}
        />
      </Switch>
    </Router>
  );
}

export default UserHomePage;
