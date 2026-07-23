export interface MasterResourceList {
  resources: Resource[];
}

export interface Resource {
  continent: string;
  country: string;
  title: string;
  data: string;
}
