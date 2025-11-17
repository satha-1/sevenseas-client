export type UserRole = "super_admin" | "admin" | "sales_manager" | "assistant_sales_manager" | "sales_executive"

export type UserTitle = "Mr." | "Ms." | "Mrs." | "Dr." | "Prof." | "Eng." | "Ir." | "Other";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  address?: string;
  bio?: string;
  birthdate?: string | Date;
  joinDate?: string; 
  lastActive: string; 
  assignedSites?: string[]; 
  assignedTeams?: string[];
  contactNumber?: string;
}

export type Permission =
  // Dashboard permissions
  | "view_dashboard"
  | "view_analytics"

  // Site permissions
  | "view_all_sites"
  | "view_assigned_sites"
  | "manage_sites"
  | "create_site"
  | "edit_site"
  | "delete_site"

  // Agreement permissions
  | "view_all_agreements"
  | "view_assigned_agreements"
  | "manage_agreements"
  | "create_agreement"
  | "edit_agreement"
  | "delete_agreement"
  | "approve_agreement"

  // User management permissions
  | "view_users"
  | "manage_users"
  | "create_user"
  | "edit_user"
  | "delete_user"
  | "assign_roles"

  // Client management permissions
  | "view_clients"
  | "create_client"
  | "edit_client"
  | "delete_client"

  // Team management permissions
  | "view_teams"
  | "manage_teams"
  | "create_team"
  | "edit_team"
  | "delete_team"
  | "assign_teams"

  // Report permissions
  | "view_reports"
  | "view_team_reports"
  | "view_personal_reports"
  | "export_reports"

  // Settings permissions
  | "view_settings"
  | "manage_settings"
  | "system_configuration"