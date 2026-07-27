export interface MasterResourceList {
  Hotlines: Resource[];
  Organisations: Resource[];
}

export interface Resource {
  continent: string;
  country: string;
  title: string;
  data: string;
  type: 'Organisation' | 'Hotline';
}
