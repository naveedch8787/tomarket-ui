import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Card, CardContent, Divider } from "@mui/material";

import MDTypography from "components/MDTypography";
import MDBox from "components/MDBox";
import MDButton from "components/MDButton";
import MentionsInputField from "muiComponents/Mentions";
import DataTable from "muiComponents/Tables/DataTable";
import apiClient from "api-client";
import { NOTES } from "api-client/endpoints";
import { toast } from "react-toastify";
import { useUser } from "context/userContext";
import { extractMentionIds } from "helper";

const CustomerNotes = () => {
  const { id } = useParams();
  const [notes, setNotes] = useState([]);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [distributors, setDistributors] = useState([]);
  const { getUserId } = useUser();

  const notesColumns = [
    { Header: "Content", accessor: "content", align: "left" },
    { Header: "Created At", accessor: "createdAt", align: "left" },
  ];

  useEffect(() => {
    fetchNotes();
    fetchDistributorAdmins();
  }, [id]);

  const fetchDistributorAdmins = async () => {
    try {
      const { data } = await apiClient.get(`sales-rep/${getUserId()}/distributor-admins`);
      setDistributors(data);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    }
  };

  const fetchNotes = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get(NOTES + `/${id}`);
      setNotes(response.data);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
      toast.error("Failed to fetch notes");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveNote = async () => {
    try {
      const mentionedIds = extractMentionIds(note);

      await apiClient.post(NOTES, {
        content: note.replace(/@\[([^\]]+)\]\([^)]+\)/g, "@$1"),
        buyerId: Number(id),
        userIds: mentionedIds?.length > 0 ? mentionedIds : null,
      });
      toast.success("Note added successfully");
      setNote("");
      fetchNotes();
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || "Failed to save note");
    }
  };

  const notesRows = notes?.map((note) => ({
    content: note?.content,
    createdAt: new Date(note.createdAt).toLocaleString(),
  }));

  if (loading) return;

  return (
    <Card sx={{ mt: 4 }}>
      <CardContent>
        <MDTypography variant="h4" gutterBottom>
          Notes
        </MDTypography>
        <DataTable
          table={{ columns: notesColumns, rows: notesRows }}
          showTotalEntries={false}
          isSorted={false}
          noEndBorder
          showCheckbox={false}
          entriesPerPage={false}
          sx={{ overflowX: "auto" }}
        />
        <Divider sx={{ my: 4 }} />

        <MDTypography variant="h4" gutterBottom>
          Add Note
        </MDTypography>
        <MentionsInputField
          value={note}
          onChange={setNote}
          placeholder="Enter note here and use @ to mention distributor..."
          data={distributors}
          trigger="@"
        />

        <MDBox mt={1}>
          <MDButton
            variant="contained"
            color="success"
            onClick={handleSaveNote}
            disabled={!note.trim()}
          >
            Save Note
          </MDButton>
        </MDBox>
      </CardContent>
    </Card>
  );
};

export default CustomerNotes;
