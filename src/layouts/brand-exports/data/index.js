import { normalizeDate, Name } from "helper";
import MDButton from "components/MDButton";

export const exportHistoryTableData = (exportHistoryData = []) => {
  const DownloadButton = ({ url }) => {
    const handleClick = () => {
      const link = document.createElement("a");
      link.href = url;
      link.download = url.split("/").pop();
      link.click();
    };

    return (
      <MDButton type="button" variant="gradient" color="success" onClick={handleClick}>
        Download
      </MDButton>
    );
  };

  return {
    columns: [
      { Header: "File Name", accessor: "fileName", align: "left", disableSortBy: false },
      { Header: "Upload Time", accessor: "createdAt", align: "center", disableSortBy: false },
      { Header: "Download", accessor: "downloadLink", align: "center", disableSortBy: true },
    ],

    rows: exportHistoryData?.map((item) => ({
      id: item?.id,
      fileName: <Name name={item?.fileName || "N/A"} />,
      type: <Name name={item?.type || "N/A"} />,
      createdAt: <Name name={normalizeDate(item?.createdAt) || "N/A"} />,
      downloadLink: <DownloadButton url={item?.s3Link} />,
    })),
  };
};
