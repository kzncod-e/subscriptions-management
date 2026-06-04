export const useRouter = jest.fn();
export const useAuth = jest.fn();
export const Redirect = jest.fn();
export const Link = jest.fn();

export type Href = string | { pathname: string };
export type Router = {
  replace: (href: Href) => void;
  push: (href: Href) => void;
  back: () => void;
};