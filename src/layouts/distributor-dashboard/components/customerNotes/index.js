import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Card, CardContent, Divider } from "@mui/material";

import MDBox from "components/MDBox";
import MentionsInputField from "muiComponents/Mentions";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";
import DataTable from "muiComponents/Tables/DataTable";
import apiClient from "api-client";
import { NOTES } from "api-client/endpoints";
import { toast } from "react-toastify";
import { normalizeDate, extractMentionIds } from "helper";

const CustomerNotes = () => {
  const { id } = useParams();
  const [note, setNote] = useState("");
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [salesReps, setSalesReps] = useState([]);

  const notesColumns = [
    { Header: "Content", accessor: "content", align: "left" },
    { Header: "Created At", accessor: "createdAt", align: "left" },
  ];

  useEffect(() => {
    fetchNotes();
    fetchSalesReps();
  }, [id]);

  const fetchSalesReps = async () => {
    try {
      const { data } = await apiClient.get(`buyers/${id}/sales-reps`);
      setSalesReps(data);
    } catch (error) {
      console.error(error?.response?.data?.message || error?.message);
    }
  };

  const fetchNotes = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get(NOTES + `/${id}`);
      setNotes(response?.data);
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
    content: note.content,
    createdAt: normalizeDate(note.createdAt),
  }));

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
          placeholder="Enter note here and use @ to mention sales rep..."
          data={salesReps}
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
