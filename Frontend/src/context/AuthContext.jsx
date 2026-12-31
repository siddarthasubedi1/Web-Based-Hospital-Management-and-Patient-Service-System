import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const AuthContext =
  createContext(null);

const USERS_KEY =
  "gph.users";

const SESSION_KEY =
  "gph.session";

function readJSON(
  key,
  fallback
) {
  try {
    return (
      JSON.parse(
        localStorage.getItem(key)
      ) ?? fallback
    );
  } catch {
    return fallback;
  }
}

export function AuthProvider({
  children,
}) {
  const [user, setUser] =
    useState(null);

  const [ready, setReady] =
    useState(false);

  useEffect(() => {
    setUser(
      readJSON(
        SESSION_KEY,
        null
      )
    );

    setReady(true);
  }, []);

  const register = async ({
    fullName,
    email,
    phone,
    password,
  }) => {
    const users =
      readJSON(
        USERS_KEY,
        []
      );

    const exists =
      users.some(
        (item) =>
          item.email.toLowerCase() ===
          email.toLowerCase() ||
          item.phone === phone
      );

    if (exists) {
      throw new Error(
        "An account with this email or phone already exists."
      );
    }

    const account = {
      id:
        crypto.randomUUID?.() ||
        String(Date.now()),

      fullName,
      email,
      phone,
      password,
    };

    const updated = [
      ...users,
      account,
    ];

    localStorage.setItem(
      USERS_KEY,
      JSON.stringify(
        updated
      )
    );

    const safeUser = {
      id:
        account.id,

      fullName:
        account.fullName,

      email:
        account.email,

      phone:
        account.phone,
    };

    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify(
        safeUser
      )
    );

    setUser(
      safeUser
    );

    return safeUser;
  };

  const login = async (
    identifier,
    password
  ) => {
    const users =
      readJSON(
        USERS_KEY,
        []
      );

    const found =
      users.find(
        (item) =>
          (item.email.toLowerCase() ===
            identifier.toLowerCase() ||
            item.phone ===
            identifier) &&
          item.password ===
          password
      );

    if (!found) {
      throw new Error(
        "Incorrect email/phone or password."
      );
    }

    const safeUser = {
      id:
        found.id,

      fullName:
        found.fullName,

      email:
        found.email,

      phone:
        found.phone,
    };

    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify(
        safeUser
      )
    );

    setUser(
      safeUser
    );

    return safeUser;
  };

  const logout = () => {
    localStorage.removeItem(
      SESSION_KEY
    );

    setUser(null);
  };

  const value =
    useMemo(
      () => ({
        user,
        ready,
        register,
        login,
        logout,
      }),
      [user, ready]
    );

  return (
    <AuthContext.Provider
      value={value}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(
    AuthContext
  );
}