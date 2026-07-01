import { useEffect, useState } from "react";
import { useAsyncDebounce } from "react-table";
import { toast } from "react-toastify";
import Card from "@mui/material/Card";

import MDBox from "components/MDBox";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";
import PaginatedDataTable from "muiComponents/Tables/PaginatedDataTable";
import { tableInventoryData } from "./productInventoryTable";
import AddInventoryModal from "../components/Modals/addInventoryModal";

import apiClient from "api-client";
import { PRODUCT_SALE_UNITS } from "api-client/endpoints";
import EditInventoryModal from "../components/Modals/editInventoryModal";
import ConfirmationDialog from "layouts/contentOrganization/components/Modals";
import { Pagination } from "helper";

const ProductInventory = ({ productId }) => {
  const [inventoryData, setInventoryData] = useState([]);
  const [meta, setMeta] = useState();
  const [openEditInventoryModal, setOpenEditInventoryModal] = useState(false);
  const [selectedInventory, setSelectedInventory] = useState(null);
  const [searchValue, setSearchValue] = useState("");
  const [openAddInventoryModal, setOpenAddInventoryModal] = useState(false);
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);
  const [inventoryToDelete, setInventoryToDelete] = useState(null);
  const [entriesPerPage, setEntriesPerPage] = useState(Pagination.DefaultLimit);

  useEffect(() => {
    fetchProductInventory();
  }, [productId, entriesPerPage]);

  const fetchProductInventory = async (page = Pagination.DefaultPage, limit = entriesPerPage) => {
    try {
      const endpoint = PRODUCT_SALE_UNITS + `/${productId}`;
      const {
        data: { data: inventoryData, meta: metaData },
      } = await apiClient.get(endpoint, {
        page,
        limit,
        ...(searchValue ? { search: searchValue } : {}),
      });
      setInventoryData(inventoryData);
      setMeta(metaData);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    }
  };

  const handleSearchChange = (value) => {
    setSearchValue(value);
    debounceFetchInventory();
  };

  const debounceFetchInventory = useAsyncDebounce(() => {
    fetchProductInventory();
  }, 300);

  const handleOpenEditInventoryModal = (inventory) => {
    setSelectedInventory(inventory);
    setOpenEditInventoryModal(true);
  };

  const handleCloseModal = () => {
    setOpenEditInventoryModal(false);
    setSelectedInventory(null);
  };

  const handleOpenAddInventoryModal = () => setOpenAddInventoryModal(true);

  const handleCloseAddInventoryModal = () => setOpenAddInventoryModal(false);

  const handleOpenDeleteConfirmation = (inventory) => {
    setInventoryToDelete(inventory);
    setIsConfirmationOpen(true);
  };

  const handleCloseConfirmationDialog = () => {
    setIsConfirmationOpen(false);
    setInventoryToDelete(null);
  };

  const handleDeleteInventory = async () => {
    if (inventoryToDelete) {
      try {
        const endpoint = PRODUCT_SALE_UNITS + `/${inventoryToDelete?.id}`;
        await apiClient.delete(endpoint);
        fetchProductInventory();
        handleCloseConfirmationDialog();
      } catch (error) {
        toast.error(error?.response?.data?.message || error?.message);
      }
    }
  };

  const tableData = tableInventoryData(
    inventoryData,
    handleOpenEditInventoryModal,
    handleOpenDeleteConfirmation
  );

  return (
    <>
      <Card>
        <MDBox display="flex" justifyContent="space-between" alignItems="center" p={3}>
          <MDBox>
            <MDTypography variant="h5" gutterBottom>
              Product Inventory
            </MDTypography>
          </MDBox>
          <MDBox>
            <MDButton
              onClick={handleOpenAddInventoryModal}
              type="submit"
              variant="gradient"
              color="success"
              fullWidth
              disabled={inventoryData?.length > 0}
            >
              Add Inventory
            </MDButton>
          </MDBox>
        </MDBox>
        <MDBox>
          <PaginatedDataTable
            name="products"
            table={tableData}
            showTotalEntries={true}
            onEntriesPerPageChange={(value) => setEntriesPerPage(value)}
            entriesPerPage={true}
            isSorted={true}
            canSearch={true}
            noEndBorder
            fetchData={fetchProductInventory}
            onSearch={handleSearchChange}
            meta={meta}
          />
        </MDBox>
      </Card>
      <EditInventoryModal
        productId={productId}
        selectedInventory={selectedInventory}
        onUpdate={fetchProductInventory}
        onOpen={openEditInventoryModal}
        onCancel={handleCloseModal}
        onClose={handleCloseModal}
      />
      <AddInventoryModal
        productId={productId}
        onAddInventory={fetchProductInventory}
        onOpen={openAddInventoryModal}
        onCancel={handleCloseAddInventoryModal}
        onClose={handleCloseAddInventoryModal}
      />

      <ConfirmationDialog
        text="Are you sure you want to delete this inventory?"
        isOpen={isConfirmationOpen}
        onClose={handleCloseConfirmationDialog}
        onConfirm={handleDeleteInventory}
      />
    </>
  );
};

export default ProductInventory;
