package hrms.ui

navigation[route] {
  some i, j
  perm := data.hrms.roles[input.user.role].permissions[i]
  route := data.hrms.navigation_by_permission[perm][j]
}