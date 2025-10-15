interface Props {
  Type:
    | "primary"
    | "link"
    | "secondary"
    | "success"
    | "dark"
    | "danger"
    | "warning"
    | "light"
    | "info";
  children: string;
  OnClick: (name: string) => void;
}

const Button = (prop: Props) => {
  return (
    <button
      type="button"
      className="primary"
      onClick={() => prop.OnClick(prop.children)}
    >
      {prop.children}
    </button>
  );
};
export default Button;
