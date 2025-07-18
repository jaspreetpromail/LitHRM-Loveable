export class ServerPageModel<TModel> {
  isSuccess: boolean = false;
  pageNo: number = 1;
  pageSize: number = 0;
  total: number = 0;
  items: Array<TModel> = [];
  serverPaging:boolean = true;
  primaryColor: string;
  sidebarColor: string;
  tabsColor: string;
  favicon: string | null | undefined;
}

export class RolesModel<TModel> {
  isSuccess: boolean = false;
  items: Array<TModel> = [];
}
