import { useState, useEffect } from "react";
import { Grid, List, ListItem, ListItemText, InputAdornment, Stack } from "@mui/material";
import CancelIcon from "@mui/icons-material/Cancel";
import PlaceIcon from "@mui/icons-material/Place";

import GoogleMaps from "./googleMap";
import MDInput from "components/MDInput";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import apiClient from "api-client";
import { SALES_BUYER_RECENT_PURCHASE } from "api-client/endpoints";
import BuyerRecentPurchases from "./buyerRecentPurchses";
import FilterDropdown from "components/FilterDropDown";
import { SourceOptions } from "helper";

const Maps = ({
  data,
  name = "Search Customers",
  sourceOption = SourceOptions,
  noResultsMessage = "No customers location found.",
  salesRepId,
  isSalesRep = false,
  distributorAdmin = false,
  distributorId,
}) => {
  const [searchValue, setSearchValue] = useState("");
  const [selectedBuyer, setSelectedBuyer] = useState(null);
  const [buyerRecentPurchase, setBuyerRecentPurchase] = useState();
  const [availableSources, setAvailableSources] = useState([]);
  const [source, setSource] = useState([]);

  useEffect(() => {
    if (data && data?.length > 0 && sourceOption.length > 0) {
      const uniqueSources = [...new Set(data.map((item) => item?.source))];
      const filteredSourceOptions = sourceOption.filter((option) =>
        uniqueSources.includes(option?.id)
      );
      setAvailableSources(filteredSourceOptions);
      if (filteredSourceOptions?.length > 0) {
        setSource([filteredSourceOptions[0]?.id]);
      }
    }
  }, [data]);

  const handleSearchChange = (e) => {
    setSearchValue(e.target.value);
    setSelectedBuyer(null);
  };

  const handleResetSearch = () => {
    setSearchValue("");
    setSelectedBuyer(null);
    setBuyerRecentPurchase(null);
  };

  const fetchBuyerRecentPurchases = async (buyer) => {
    if (name !== "Search Customers") {
      setSelectedBuyer(buyer);
      setSearchValue(buyer?.name);
    } else {
      const url =
        isSalesRep && salesRepId
          ? `/sales-rep/${salesRepId}/recent-purchases/${buyer?.id}`
          : distributorAdmin && distributorId
          ? `distributors/${distributorId}/recent-purchases/${buyer?.id}`
          : `${SALES_BUYER_RECENT_PURCHASE}/${buyer?.id}`;

      try {
        const { data } = await apiClient.get(url);
        setSelectedBuyer(buyer);
        setSearchValue(buyer?.name);
        setBuyerRecentPurchase(data || []);
      } catch (error) {
        console.error(error?.response?.data?.message);
      }
    }
  };

  const filteredData = data?.filter((item) => {
    const matchesName = item?.name?.toLowerCase().includes(searchValue?.toLowerCase() || "");
    const matchesSource = source?.length === 0 || source.includes(item?.source);
    return matchesName && matchesSource;
  });

  return (
    <MDBox>
      <Grid container spacing={2}>
        <Grid item xs={12} md={4}>
          <MDBox display="flex" alignItems="center" position="relative">
            <MDInput
              value={searchValue}
              onChange={handleSearchChange}
              placeholder={name}
              fullWidth
              InputProps={{
                endAdornment: searchValue && (
                  <InputAdornment position="end">
                    <CancelIcon onClick={handleResetSearch} style={{ cursor: "pointer" }} />
                  </InputAdornment>
                ),
              }}
            />
            <MDBox mb={1}>
              {availableSources?.length > 0 && (
                <FilterDropdown
                  options={availableSources}
                  onFilterChange={setSource}
                  selected={source}
                />
              )}
            </MDBox>
          </MDBox>
          <MDBox
            sx={{
              maxHeight: "450px",
              overflowY: "auto",
              marginTop: "10px",
              borderRadius: "4px",
            }}
          >
            <List>
              {filteredData?.length > 0 ? (
                filteredData?.map((buyer) => (
                  <ListItem
                    key={buyer?.id}
                    onClick={() => fetchBuyerRecentPurchases(buyer)}
                    sx={{
                      cursor: "pointer",
                      borderBottom: "1px solid #eee",
                      px: 2,
                    }}
                  >
                    <ListItemText
                      primary={
                        <MDTypography variant="caption" fontWeight="bold">
                          {buyer?.name}
                        </MDTypography>
                      }
                      secondary={
                        <Stack
                          component="span"
                          direction="row"
                          alignItems="center"
                          spacing={1}
                          mb={1}
                        >
                          <PlaceIcon fontSize="small" color="error" />
                          <MDTypography variant="caption" component="span">
                            {buyer?.address}
                          </MDTypography>
                        </Stack>
                      }
                    />
                  </ListItem>
                ))
              ) : (
                <MDBox p={2} textAlign="center">
                  <MDTypography variant="body2" color="text">
                    {noResultsMessage}
                  </MDTypography>
                </MDBox>
              )}
            </List>
            {selectedBuyer && buyerRecentPurchase && name === "Search Customers" && (
              <BuyerRecentPurchases buyer={selectedBuyer} purchases={buyerRecentPurchase} />
            )}
          </MDBox>
        </Grid>
        <Grid item xs={12} md={8}>
          <GoogleMaps
            data={filteredData?.map((buyer) => ({
              id: buyer?.id,
              name: buyer?.name,
              address: buyer?.address,
              long: buyer?.long,
              lat: buyer?.lat,
              color: buyer?.color || "red",
            }))}
            selectedBuyer={selectedBuyer}
            handleBuyer={fetchBuyerRecentPurchases}
          />
        </Grid>
      </Grid>
    </MDBox>
  );
};

export default Maps;
