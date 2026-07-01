import MDButton from "components/MDButton";

import { normalizeDate, Name } from "helper";

export const tableExternalOrderData = (externalOrders) => {
  return {
    columns: [
      { Header: "Product Name", accessor: "productName", align: "left", disableSortBy: false },
      { Header: "Customer Name", accessor: "customerName", align: "left", disableSortBy: false },
      { Header: "Quantity", accessor: "quantity", align: "center", disableSortBy: false },
      { Header: "Order Date", accessor: "orderDate", align: "center", disableSortBy: false },
      { Header: "Rep Name", accessor: "repName", align: "center", disableSortBy: false },
    ],
    rows: externalOrders?.map((externalOrder) => ({
      id: externalOrder.id,
      customerId: externalOrder.buyer?.id,
      salesRepId: externalOrder?.salesRep?.id,
      productId: externalOrder?.product?.id,
      productName: <Name name={externalOrder?.product?.name ?? externalOrder?.productName} />,
      customerName: <Name name={externalOrder.buyer?.displayName} />,
      quantity: <Name name={externalOrder.quantity} />,
      orderDate: (
        <Name name={externalOrder?.orderDate ? normalizeDate(externalOrder?.orderDate) : "N/A"} />
      ),

      repName: <Name name={externalOrder?.salesRep?.userName || "N/A"} />,
    })),
  };
};

export const tableFilesData = (files) => {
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
      { Header: "Name", accessor: "displayName", align: "left", disableSortBy: false },
      { Header: "Upload Time", accessor: "createdAt", align: "left", disableSortBy: false },
      { Header: "Download", accessor: "downloadLink", align: "center", disableSortBy: true },
    ],
    rows: files?.map((file) => ({
      id: file.id,
      displayName: <Name name={file.displayName} />,
      downloadLink: <DownloadButton url={file.s3Link} />,
      createdAt: <Name name={normalizeDate(file.createdAt, true)} />,
    })),
  };
};
