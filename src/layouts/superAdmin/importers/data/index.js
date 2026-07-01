import { Name } from "helper";

export const tableImporterData = (importers) => {
  return {
    columns: [
      {
        Header: "Importer Name",
        accessor: "importerName",
        align: "left",
        disableSortBy: false,
      },
      {
        Header: "Status",
        accessor: "status",
        align: "center",
        disableSortBy: true,
      },
    ],
    rows: importers?.map((importer) => ({
      id: importer?.id,
      accountId: importer?.account?.id,
      importerName: <Name name={importer?.name} />,
      status: <Name name={importer?.account?.status} />,
    })),
  };
};
