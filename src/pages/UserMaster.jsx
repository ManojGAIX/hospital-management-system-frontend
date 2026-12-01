import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { sortNewestFirst } from "../utils/sortNewestFirst";

import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  Stack,
  Chip,
  Avatar,
  Divider,
  InputAdornment,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  MenuItem,
} from "@mui/material";

import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import PersonIcon from "@mui/icons-material/Person";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";

import api from "../services/api";

export default function UserMaster() {
  const [users, setUsers] = useState([]);

  const [privileges, setPrivileges] = useState([]);

  const [groupedPrivileges, setGroupedPrivileges] = useState({});

  const [selectedPrivileges, setSelectedPrivileges] = useState([]);

  const [loadingUsers, setLoadingUsers] = useState(false);

  const [loadingPrivileges, setLoadingPrivileges] = useState(false);

  const [selectedUser, setSelectedUser] = useState(null);

  const [userSearch, setUserSearch] = useState("");

  const [privilegeSearch, setPrivilegeSearch] = useState("");

  const [editingUserId, setEditingUserId] = useState(null);

  const [expandedModule, setExpandedModule] = useState("DASHBOARD");

  const [userForm, setUserForm] = useState({
    username: "",
    password: "",
    role: "RECEPTION",
    status: "ACTIVE",
  });

  useEffect(() => {
    loadUsers();
    loadPrivileges();
  }, []);

  const loadPrivileges = async () => {
    try {
      setLoadingPrivileges(true);

      const res = await api.get("api/privileges");
      //     console.log("setPrivileges", res.data);
      //console.log(res.data);
      setPrivileges(res.data);

      groupPrivileges(res.data);
    } finally {
      setLoadingPrivileges(false);
    }
  };

  const loadUsers = async () => {
    try {
      setLoadingUsers(true);

      const res = await api.get("api/users");

      setUsers(sortNewestFirst(res.data));
    } finally {
      setLoadingUsers(false);
    }
  };
  const groupPrivileges = (data) => {
    const grouped = {};

    data.forEach((item) => {
      const module = item.module || "OTHER";

      if (!grouped[module]) {
        grouped[module] = [];
      }

      grouped[module].push(item);
    });

    setGroupedPrivileges(grouped);
  };

  const getPrivilegeLabel = (priv) => {
    return (
      priv.description ||
      priv.pageName ||
      priv.pageLink ||
      priv.privilegeName ||
      priv.module ||
      "Unknown"
    );
  };

  const filteredUsers = users.filter((user) =>
    (user.username || "").toLowerCase().includes(userSearch.toLowerCase()),
  );

  const roleTemplates = {
    ADMIN: privileges.map((item) => item.id),

    DOCTOR: privileges
      .filter((item) =>
        ["DOCTOR", "PRESCRIPTION", "PATIENT", "APPOINTMENT"].includes(
          item.module,
        ),
      )
      .map((item) => item.id),

    RECEPTION: privileges
      .filter((item) =>
        ["PATIENT", "APPOINTMENT", "BILLING"].includes(item.module),
      )
      .map((item) => item.id),

    STAFF: [],
  };

  const handlePrivilegeToggle = (id) => {
    setSelectedPrivileges((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }

      return [...prev, id];
    });
  };

  const handleModuleToggle = (module) => {
    const modulePrivileges = groupedPrivileges[module].map((item) => item.id);

    const allSelected = modulePrivileges.every((id) =>
      selectedPrivileges.includes(id),
    );

    if (allSelected) {
      setSelectedPrivileges(
        selectedPrivileges.filter((id) => !modulePrivileges.includes(id)),
      );
    } else {
      setSelectedPrivileges([
        ...new Set([...selectedPrivileges, ...modulePrivileges]),
      ]);
    }
  };

  const isModuleSelected = (module) => {
    const modulePrivileges =
      groupedPrivileges[module]?.map((item) => item.id) || [];

    return (
      modulePrivileges.length > 0 &&
      modulePrivileges.every((id) => selectedPrivileges.includes(id))
    );
  };

  const getModuleCount = (module) => {
    const modulePrivileges =
      groupedPrivileges[module]?.map((item) => item.id) || [];

    const selected = modulePrivileges.filter((id) =>
      selectedPrivileges.includes(id),
    );

    return `${selected.length}/${modulePrivileges.length}`;
  };

  const filterPrivileges = (module) => {
    return groupedPrivileges[module].filter((priv) => {
      const name = getPrivilegeLabel(priv);

      return name.toLowerCase().includes(privilegeSearch.toLowerCase());
    });
  };

  const handleUserChange = (e) => {
    setUserForm({
      ...userForm,

      [e.target.name]: e.target.value,
    });
  };

  const handleRoleChange = (e) => {
    const role = e.target.value;

    setUserForm({
      ...userForm,

      role: role,
    });

    if (roleTemplates[role]) {
      setSelectedPrivileges(roleTemplates[role]);
    } else {
      setSelectedPrivileges(roleTemplates.RECEPTION);
    }
  };

  const openCreateUser = () => {
    setUserForm({
      username: "",
      password: "",
      role: "RECEPTION",
      status: "ACTIVE",
    });

    setSelectedPrivileges([]);

    setOpenUserDialog(true);
  };

  const toggleStatus = async (user) => {
    const payload = {
      username: user.username,

      role: user.role,

      status: user.status === "ACTIVE" ? "INACTIVE" : "ACTIVE",
    };

    try {
      await api.put(
        `api/users/${user.id}`,

        payload,
      );

      loadUsers();
    } catch (error) {
      console.error("Status Update Error", error);
    }
  };

  const saveUser = async () => {
    const payload = {
      username: userForm.username,

      password: userForm.password,

      role: userForm.role,

      status: userForm.status,

      privileges: selectedPrivileges.map((id) => ({
        id: id,
      })),
    };

    console.log("payload", payload);
    try {
      if (editingUserId) {
        await api.put(
          `api/users/${editingUserId}`,

          payload,
        );
        toast.success("User Updated Successfully");
      } else {
        await api.post(
          "api/users",

          payload,
        );
        toast.success("User Saved Successfully");
      }

      loadUsers();

      setEditingUserId(null);
    } catch (error) {
      console.error("Save User Error", error);
      toast.error("Failed to save user");
    }
  };

  const editUser = (user) => {
    setSelectedUser(user);

    setEditingUserId(user.id);

    setUserForm({
      username: user.username || "",
      password: "",
      role: user.role || "RECEPTION",
      status: user.status || "ACTIVE",
    });

    setSelectedPrivileges(user.privileges?.map((p) => p.id) || []);
  };

  const createNewUser = () => {
    setSelectedUser(null);

    setEditingUserId(null);

    setSelectedPrivileges([]);

    setUserForm({
      username: "",
      password: "",
      role: "RECEPTION",
      status: "ACTIVE",
    });
  };

  const openDeleteDialog = (id) => {
    setDeleteUserId(id);

    setDeleteDialog(true);
  };

  const closeDeleteDialog = () => {
    setDeleteUserId(null);

    setDeleteDialog(false);
  };

  const deleteUser = async () => {
    try {
      await api.delete(`api/users/${deleteUserId}`);

      loadUsers();

      closeDeleteDialog();
    } catch (error) {
      console.error("Delete User Error", error);
    }
  };

  return (
    <Box
      sx={{
        p: { xs: 1.5, sm: 2.5 },
        background: (theme) =>
          theme.palette.mode === "dark" ? "transparent" : "#F4F7FB",
        minHeight: "100vh",
      }}
    >
      {/* KPI SUMMARY ROW */}
      <Grid container spacing={2} mb={2.5}>
        {[
          {
            label: "Total Users",
            value: users.length,
            gradient: "linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%)",
          },
          {
            label: "Active Users",
            value: users.filter((u) => u.status === "ACTIVE").length,
            gradient: "linear-gradient(135deg, #059669 0%, #22C55E 100%)",
          },
          {
            label: "Administrators",
            value: users.filter((u) => u.role === "ADMIN").length,
            gradient: "linear-gradient(135deg, #D97706 0%, #F59E0B 100%)",
          },
          {
            label: "Privileges",
            value: privileges.length,
            gradient: "linear-gradient(135deg, #6D28D9 0%, #8B5CF6 100%)",
          },
        ].map((kpi) => (
          <Grid size={{ xs: 6, md: 3 }} key={kpi.label}>
            <Paper
              elevation={0}
              sx={{
                p: 2,
                borderRadius: "16px",
                background: kpi.gradient,
                color: "#fff",
                boxShadow: "0 8px 20px rgba(15,23,42,0.10)",
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  color: "rgba(255,255,255,0.88)",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: 0.5,
                }}
              >
                {kpi.label}
              </Typography>
              <Typography
                variant="h4"
                fontWeight={800}
                sx={{ mt: 0.5, fontVariantNumeric: "tabular-nums" }}
              >
                {kpi.value}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2.5} alignItems="flex-start">
        {/* LEFT PANEL */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper
            elevation={0}
            sx={{
              borderRadius: "16px",
              p: 2.5,
              border: "1px solid",
              borderColor: "divider",
              bgcolor: "background.paper",
              maxHeight: { md: "calc(100vh - 220px)" },
              overflow: "auto",
              "& .MuiOutlinedInput-root": { borderRadius: "12px" },
            }}
          >
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              mb={2}
            >
              <Typography variant="h6" fontWeight={700}>
                Users ({filteredUsers.length})
              </Typography>
              <Button
                variant="contained"
                size="small"
                startIcon={<AddIcon />}
                onClick={createNewUser}
                sx={{
                  borderRadius: "10px",
                  px: 1.75,
                  textTransform: "none",
                  fontWeight: 700,
                  background: "linear-gradient(135deg, #1E40AF, #2563EB)",
                }}
              >
                New User
              </Button>
            </Stack>

            <TextField
              fullWidth
              size="small"
              placeholder="Search User..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                },
              }}
            />

            <Stack spacing={1.5} mt={2.5}>
              {filteredUsers.length === 0 ? (
                <Paper
                  elevation={0}
                  sx={{
                    p: 4,
                    textAlign: "center",
                    borderRadius: "14px",
                    bgcolor: "action.hover",
                  }}
                >
                  <PersonIcon
                    sx={{
                      fontSize: 44,
                      color: "text.secondary",
                    }}
                  />

                  <Typography mt={1.5} color="text.secondary">
                    No Users Found
                  </Typography>
                </Paper>
              ) : (
                filteredUsers.map((user) => (
                  <Paper
                    key={user.id}
                    elevation={0}
                    onClick={() => editUser(user)}
                    sx={{
                      p: 1.75,
                      cursor: "pointer",
                      borderRadius: "14px",
                      border:
                        selectedUser?.id === user.id
                          ? "2px solid"
                          : "1px solid",
                      borderColor:
                        selectedUser?.id === user.id ? "primary.main" : "divider",
                      transition: "all .2s ease",

                      "&:hover": {
                        borderColor: "primary.main",
                        transform: "translateY(-1px)",
                      },
                    }}
                  >
                    <Stack direction="row" spacing={2} alignItems="center">
                      <Avatar sx={{ bgcolor: "#1976d2" }}>
                        <Typography fontWeight="700" fontSize={22}>
                          {(user.username || "U").charAt(0).toUpperCase()}
                        </Typography>
                      </Avatar>

                      <Box flex={1}>
                        <Typography fontWeight={700}>
                          {user.username}
                        </Typography>

                        <Stack direction="row" spacing={1} mt={0.5}>
                          <Chip
                            size="small"
                            label={user.role}
                            color="primary"
                          />

                          <Chip
                            size="small"
                            label={user.status}
                            color={
                              user.status === "ACTIVE" ? "success" : "error"
                            }
                          />
                        </Stack>
                      </Box>
                    </Stack>
                  </Paper>
                ))
              )}
            </Stack>
          </Paper>
        </Grid>

        {/* RIGHT PANEL */}

        <Grid size={{ xs: 12, md: 8 }}>
          <Paper
            elevation={0}
            sx={{
              borderRadius: "16px",
              p: { xs: 2, sm: 3 },
              border: "1px solid",
              borderColor: "divider",
              bgcolor: "background.paper",
              "& .MuiOutlinedInput-root": { borderRadius: "12px" },
            }}
          >
            <Stack direction="row" spacing={2} alignItems="center" mb={2.5}>
              <Avatar
                sx={{
                  width: 52,
                  height: 52,
                  background: "linear-gradient(135deg, #1E40AF, #2563EB)",
                }}
              >
                <PersonIcon />
              </Avatar>

              <Box>
                <Typography variant="h5" fontWeight={700}>
                  {editingUserId ? "Edit User" : "Create User"}
                </Typography>

                <Typography variant="body2" color="text.secondary">
                  Configure user details and permissions
                </Typography>
              </Box>
            </Stack>

            <Divider sx={{ mb: 3 }} />

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  size="small"
                  label="Username"
                  name="username"
                  value={userForm.username}
                  onChange={handleUserChange}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  size="small"
                  label="Password"
                  type="password"
                  name="password"
                  value={userForm.password}
                  onChange={handleUserChange}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Role"
                  name="role"
                  value={userForm.role}
                  onChange={handleRoleChange}
                >
                  <MenuItem value="ADMIN">ADMIN</MenuItem>

                  <MenuItem value="DOCTOR">DOCTOR</MenuItem>

                  <MenuItem value="RECEPTION">Reception</MenuItem>

                  <MenuItem value="STAFF">STAFF</MenuItem>
                </TextField>
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Status"
                  name="status"
                  value={userForm.status}
                  onChange={handleUserChange}
                >
                  <MenuItem value="ACTIVE">Active</MenuItem>

                  <MenuItem value="INACTIVE">Inactive</MenuItem>
                </TextField>
              </Grid>
            </Grid>

            <Divider sx={{ my: 3 }} />

            {/* PART 3 WILL START HERE */}

            <Box>
              <Typography variant="h6" fontWeight={700} mb={2}>
                Privilege Management
              </Typography>

              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={1.5}
                alignItems={{ xs: "stretch", sm: "center" }}
                sx={{ mb: 2.5 }}
              >
                <TextField
                  size="small"
                  fullWidth
                  placeholder="Search Privilege..."
                  value={privilegeSearch}
                  onChange={(e) => setPrivilegeSearch(e.target.value)}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon />
                        </InputAdornment>
                      ),
                    },
                  }}
                />

                <Button
                  variant="outlined"
                  size="small"
                  onClick={() =>
                    setSelectedPrivileges(privileges.map((p) => p.id))
                  }
                  sx={{
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                    borderRadius: "10px",
                    textTransform: "none",
                    fontWeight: 700,
                    px: 2,
                    height: 40,
                  }}
                >
                  Select All
                </Button>

                <Button
                  variant="outlined"
                  size="small"
                  color="error"
                  onClick={() => setSelectedPrivileges([])}
                  sx={{
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                    borderRadius: "10px",
                    textTransform: "none",
                    fontWeight: 700,
                    px: 2,
                    height: 40,
                  }}
                >
                  Clear All
                </Button>
              </Stack>

              <Paper
                variant="outlined"
                sx={{
                  borderRadius: "14px",
                  overflow: "hidden",
                }}
              >
                {Object.entries(groupedPrivileges).map(([module, items]) => {
                  const filteredItems = items.filter((priv) => {
                    return getPrivilegeLabel(priv)
                      .toLowerCase()
                      .includes(privilegeSearch.toLowerCase());
                  });

                  if (privilegeSearch && filteredItems.length === 0) {
                    return null;
                  }

                  return (
                    <Accordion
                      key={module}
                      disableGutters
                      elevation={0}
                      expanded={expandedModule === module}
                      onChange={() =>
                        setExpandedModule(
                          expandedModule === module ? null : module,
                        )
                      }
                      sx={{
                        "&:before": {
                          display: "none",
                        },
                        borderBottom: "1px solid #E5E7EB",
                      }}
                    >
                      <AccordionSummary
                        expandIcon={<ExpandMoreIcon />}
                        sx={{
                          minHeight: 56,
                          "& .MuiAccordionSummary-content": {
                            margin: 0,
                          },
                        }}
                      >
                        <Stack
                          direction="row"
                          justifyContent="space-between"
                          alignItems="center"
                          width="100%"
                        >
                          <Typography fontWeight={700}>{module}</Typography>

                          <Chip
                            size="small"
                            color="primary"
                            label={getModuleCount(module)}
                          />
                        </Stack>
                      </AccordionSummary>

                      <AccordionDetails
                        sx={{
                          background: "#FAFAFA",
                        }}
                      >
                        <Grid container spacing={1}>
                          {filteredItems.map((priv) => (
                            <Grid size={{ xs: 12, md: 6 }} key={priv.id}>
                              <FormControlLabel
                                control={
                                  <Checkbox
                                    checked={selectedPrivileges.includes(
                                      priv.id,
                                    )}
                                    onChange={() =>
                                      handlePrivilegeToggle(priv.id)
                                    }
                                  />
                                }
                                label={`${priv.permissionName} (${priv.permissionCode})`}
                              />
                            </Grid>
                          ))}
                        </Grid>
                      </AccordionDetails>
                    </Accordion>
                  );
                })}
              </Paper>
            </Box>

            <Box
              sx={{
                pt: 2.5,
                mt: 3,
                borderTop: "1px solid",
                borderColor: "divider",
                display: "flex",
                justifyContent: "flex-end",
                alignItems: "center",
              }}
            >
              <Button
                disableElevation
                variant="contained"
                size="large"
                onClick={saveUser}
                sx={{
                  px: 4,
                  height: 44,
                  borderRadius: "12px",
                  textTransform: "none",
                  fontWeight: 700,
                  background: "linear-gradient(135deg,#1E40AF,#2563EB)",

                  "&:hover": {
                    background: "linear-gradient(135deg,#1E3A8A,#1D4ED8)",
                  },
                }}
              >
                {editingUserId ? "Update User" : "Save User"}
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
