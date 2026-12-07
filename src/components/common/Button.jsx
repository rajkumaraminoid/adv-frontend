export default function Button({ variant = "outline", icon: Icon, children, className = "", ...rest }) {
  return (
    <button className={`btn btn-${variant} ${className}`} {...rest}>
      {Icon && <Icon size={16} />}
      {children}
    </button>
  );
}
