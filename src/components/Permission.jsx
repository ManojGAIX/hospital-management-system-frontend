import { hasPermission } from "../utils/PermissionUtil";

const Permission = ({ permission, children }) => {
  if (!hasPermission(permission)) {
    return null;
  }

  return <>{children}</>;
};

export default Permission;