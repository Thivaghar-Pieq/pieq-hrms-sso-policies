package hrms.authz

default allow = false

allow {
  some i
  data.hrms.roles[input.user.role].permissions[i] == input.action.permission
}