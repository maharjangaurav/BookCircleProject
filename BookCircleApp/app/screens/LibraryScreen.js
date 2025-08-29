import React, { useEffect, useState } from "react";
import { 
  View, 
  Text, 
  FlatList, 
  ActivityIndicator, 
  StyleSheet, 
  Alert,
  TouchableOpacity,
  Modal,
  Pressable
} from "react-native";
import { MaterialIcons } from "react-native-vector-icons";
import { LibraryAPI } from "../api/library";

const READING_STATUS = {
  SAVED: "saved",
  READING: "reading",
  FINISHED: "finished"
};

export default function LibraryScreen() {
  const [items, setItems] = useState(null);
  const [activeTab, setActiveTab] = useState(READING_STATUS.SAVED);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    fetchLibrary();
  }, []);

  const fetchLibrary = async () => {
    try {
      const data = await LibraryAPI.list();
      setItems(data);
    } catch (e) {
      Alert.alert("Auth required", "Login first (Writer tab → Dev Login)");
      setItems([]);
    }
  };

  const updateReadingStatus = async (bookId, newStatus) => {
    setUpdatingStatus(true);
    try {
      await LibraryAPI.updateStatus(bookId, newStatus);
      // Update local state
      setItems(prevItems => 
        prevItems.map(item => 
          item.id === bookId ? { ...item, status: newStatus } : item
        )
      );
      if (modalVisible) setModalVisible(false);
    } catch (error) {
      Alert.alert("Error", "Failed to update reading status");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const updateReadingProgress = async (bookId, progress) => {
    try {
      await LibraryAPI.updateProgress(bookId, progress);
      // Update local state
      setItems(prevItems => 
        prevItems.map(item => 
          item.id === bookId ? { ...item, progress } : item
        )
      );
    } catch (error) {
      Alert.alert("Error", "Failed to update reading progress");
    }
  };

  const openStatusModal = (book) => {
    setSelectedBook(book);
    setModalVisible(true);
  };

  const renderStatusTabs = () => (
    <View style={styles.tabsContainer}>
      {Object.values(READING_STATUS).map(status => (
        <TouchableOpacity 
          key={status}
          style={[styles.tab, activeTab === status && styles.activeTab]}
          onPress={() => setActiveTab(status)}
        >
          <Text style={[styles.tabText, activeTab === status && styles.activeTabText]}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderBookItem = ({ item }) => {
    const progress = item.progress || 0;
    
    return (
      <View style={styles.bookCard}>
        <View style={styles.bookInfo}>
          <Text style={styles.bookTitle}>{item.book_title || item.book?.title}</Text>
          {item.status === READING_STATUS.READING && (
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${progress}%` }]} />
              </View>
              <Text style={styles.progressText}>{progress}% complete</Text>
            </View>
          )}
        </View>
        
        <TouchableOpacity 
          style={styles.statusButton}
          onPress={() => openStatusModal(item)}
        >
          <MaterialIcons name="more-vert" size={24} color="#757575" />
        </TouchableOpacity>
      </View>
    );
  };

  const renderStatusModal = () => {
    if (!selectedBook) return null;
    
    return (
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Update Reading Status</Text>
            <Text style={styles.modalBookTitle}>{selectedBook.book_title || selectedBook.book?.title}</Text>
            
            {updatingStatus ? (
              <ActivityIndicator size="small" color="#6200ee" />
            ) : (
              <View style={styles.statusOptions}>
                {Object.values(READING_STATUS).map(status => (
                  <TouchableOpacity 
                    key={status}
                    style={[styles.statusOption, selectedBook.status === status && styles.selectedStatus]}
                    onPress={() => updateReadingStatus(selectedBook.id, status)}
                  >
                    <Text style={styles.statusText}>
                      {status === READING_STATUS.SAVED ? 'Save for Later' : 
                       status === READING_STATUS.READING ? 'Currently Reading' : 
                       'Finished Reading'}
                    </Text>
                    {selectedBook.status === status && (
                      <MaterialIcons name="check" size={18} color="#6200ee" />
                    )}
                  </TouchableOpacity>
                ))}
                
                {selectedBook.status === READING_STATUS.READING && (
                  <View style={styles.progressInputContainer}>
                    <Text style={styles.progressLabel}>Reading Progress:</Text>
                    <View style={styles.progressControls}>
                      <TouchableOpacity 
                        style={styles.progressButton}
                        onPress={() => {
                          const newProgress = Math.max(0, (selectedBook.progress || 0) - 10);
                          updateReadingProgress(selectedBook.id, newProgress);
                        }}
                      >
                        <Text style={styles.progressButtonText}>-10%</Text>
                      </TouchableOpacity>
                      
                      <Text style={styles.progressValue}>{selectedBook.progress || 0}%</Text>
                      
                      <TouchableOpacity 
                        style={styles.progressButton}
                        onPress={() => {
                          const newProgress = Math.min(100, (selectedBook.progress || 0) + 10);
                          updateReadingProgress(selectedBook.id, newProgress);
                        }}
                      >
                        <Text style={styles.progressButtonText}>+10%</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              </View>
            )}
            
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  if (items === null) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6200ee" />
        <Text>Loading library…</Text>
      </View>
    );
  }

  const filteredItems = items.filter(item => item.status === activeTab);

  return (
    <View style={styles.container}>
      {renderStatusTabs()}
      
      {items.length === 0 ? (
        <View style={styles.emptyContainer}>
          <MaterialIcons name="library-books" size={64} color="#e0e0e0" />
          <Text style={styles.emptyText}>Your library is empty</Text>
          <Text style={styles.emptySubtext}>Books you save will appear here</Text>
        </View>
      ) : filteredItems.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No books in this category</Text>
          <Text style={styles.emptySubtext}>Try another category or add more books</Text>
        </View>
      ) : (
        <FlatList
          data={filteredItems}
          keyExtractor={(i) => String(i.id)}
          renderItem={renderBookItem}
          contentContainerStyle={styles.listContainer}
        />
      )}
      
      {renderStatusModal()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  tabsContainer: {
    flexDirection: "row",
    backgroundColor: "#fff",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: "center",
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: "#6200ee",
  },
  tabText: {
    fontSize: 14,
    color: "#757575",
  },
  activeTabText: {
    color: "#6200ee",
    fontWeight: "bold",
  },
  listContainer: {
    padding: 16,
  },
  bookCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    elevation: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  bookInfo: {
    flex: 1,
  },
  bookTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
  },
  progressContainer: {
    marginTop: 8,
  },
  progressBar: {
    height: 6,
    backgroundColor: "#e0e0e0",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#6200ee",
  },
  progressText: {
    fontSize: 12,
    color: "#757575",
    marginTop: 4,
  },
  statusButton: {
    justifyContent: "center",
    padding: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#757575",
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#9e9e9e",
    marginTop: 8,
    textAlign: "center",
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContent: {
    width: "80%",
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 20,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 8,
  },
  modalBookTitle: {
    fontSize: 16,
    color: "#757575",
    marginBottom: 16,
  },
  statusOptions: {
    marginBottom: 16,
  },
  statusOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 4,
    marginBottom: 8,
    backgroundColor: "#f5f5f5",
  },
  selectedStatus: {
    backgroundColor: "#ede7f6",
  },
  statusText: {
    fontSize: 14,
  },
  progressInputContainer: {
    marginTop: 16,
    padding: 16,
    backgroundColor: "#f5f5f5",
    borderRadius: 4,
  },
  progressLabel: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 8,
  },
  progressControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  progressButton: {
    backgroundColor: "#6200ee",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 4,
  },
  progressButtonText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  progressValue: {
    fontSize: 16,
    fontWeight: "bold",
  },
  closeButton: {
    backgroundColor: "#f5f5f5",
    paddingVertical: 10,
    borderRadius: 4,
    alignItems: "center",
  },
  closeButtonText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#6200ee",
  },
  center: { 
    flex: 1, 
    alignItems: "center", 
    justifyContent: "center" 
  },
});
