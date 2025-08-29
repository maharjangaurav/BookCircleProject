import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
  Alert,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { MaterialIcons } from 'react-native-vector-icons';
import { BooksAPI } from '../api/books';
import { LibraryAPI } from '../api/library';

const { width, height } = Dimensions.get('window');

export default function ReadingScreen({ route, navigation }) {
  const { bookId, libraryId } = route.params;
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(10); // Mock value
  const [fontSize, setFontSize] = useState(16);
  const [readingProgress, setReadingProgress] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const [bookContent, setBookContent] = useState([]);

  useEffect(() => {
    fetchBookDetails();
    fetchReadingProgress();
  }, []);

  const fetchBookDetails = async () => {
    setLoading(true);
    setError(null);

    try {
      // In a real implementation, we would use the actual API
      // const data = await BooksAPI.getById(bookId);
      
      // Mock data for demonstration
      setTimeout(() => {
        const mockBook = {
          id: bookId,
          title: "Book Title " + bookId,
          author: "Author Name",
          description: "This is a detailed description of the book.",
          published_date: "2023-01-15",
          content: generateMockContent(),
          isPremium: bookId % 2 === 0, // Even IDs are premium
          genre: bookId % 3 === 0 ? "Fiction" : "Non-Fiction",
          rating: (bookId % 5) + 1, // Rating between 1-5
        };
        setBook(mockBook);
        setBookContent(mockBook.content);
        setLoading(false);
      }, 1000);
    } catch (error) {
      setError("Failed to load book details. Please try again.");
      setLoading(false);
    }
  };

  const fetchReadingProgress = async () => {
    try {
      if (libraryId) {
        // In a real app, we would fetch the actual progress
        // const progress = await LibraryAPI.getProgress(libraryId);
        // setReadingProgress(progress);
        // setCurrentPage(Math.ceil((progress / 100) * totalPages));
        
        // Mock progress
        const mockProgress = 30; // 30%
        setReadingProgress(mockProgress);
        setCurrentPage(Math.ceil((mockProgress / 100) * totalPages));
      }
    } catch (error) {
      console.error("Error fetching reading progress:", error);
    }
  };

  const generateMockContent = () => {
    // Generate mock content with 10 pages
    const content = [];
    for (let i = 1; i <= 10; i++) {
      content.push({
        page: i,
        text: `This is page ${i} of the book. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.\n\nParagraph 2. Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.\n\nParagraph 3. Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt.`
      });
    }
    return content;
  };

  const updateReadingProgress = async () => {
    const newProgress = Math.floor((currentPage / totalPages) * 100);
    setReadingProgress(newProgress);

    try {
      if (libraryId) {
        // In a real app, we would update the progress
        // await LibraryAPI.updateProgress(libraryId, newProgress);
        console.log("Updated reading progress to", newProgress);
      }
    } catch (error) {
      console.error("Error updating reading progress:", error);
    }
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
      updateReadingProgress();
    }
  };

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
      updateReadingProgress();
    }
  };

  const toggleControls = () => {
    setShowControls(!showControls);
  };

  const renderContent = () => {
    if (!book || !bookContent || bookContent.length === 0) return null;

    const pageContent = bookContent.find(p => p.page === currentPage);
    if (!pageContent) return null;

    return (
      <TouchableOpacity 
        activeOpacity={1} 
        style={styles.contentContainer} 
        onPress={toggleControls}
      >
        <Text style={[styles.bookContent, { fontSize }]}>{pageContent.text}</Text>
      </TouchableOpacity>
    );
  };

  const renderControls = () => {
    if (!showControls) return null;

    return (
      <View style={styles.controlsContainer}>
        <View style={styles.topControls}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <MaterialIcons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.pageIndicator}>{currentPage} / {totalPages}</Text>
          <TouchableOpacity onPress={() => {}} style={styles.settingsButton}>
            <MaterialIcons name="settings" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={styles.bottomControls}>
          <TouchableOpacity 
            onPress={goToPreviousPage} 
            style={[styles.navButton, currentPage === 1 && styles.disabledButton]}
            disabled={currentPage === 1}
          >
            <MaterialIcons name="navigate-before" size={30} color={currentPage === 1 ? '#aaa' : '#fff'} />
          </TouchableOpacity>
          
          <View style={styles.progressContainer}>
            <Slider
              style={styles.progressSlider}
              minimumValue={1}
              maximumValue={totalPages}
              step={1}
              value={currentPage}
              onValueChange={setCurrentPage}
              onSlidingComplete={() => updateReadingProgress()}
              minimumTrackTintColor="#6200ee"
              maximumTrackTintColor="#e0e0e0"
              thumbTintColor="#6200ee"
            />
            <Text style={styles.progressText}>{readingProgress}% completed</Text>
          </View>
          
          <TouchableOpacity 
            onPress={goToNextPage} 
            style={[styles.navButton, currentPage === totalPages && styles.disabledButton]}
            disabled={currentPage === totalPages}
          >
            <MaterialIcons name="navigate-next" size={30} color={currentPage === totalPages ? '#aaa' : '#fff'} />
          </TouchableOpacity>
        </View>

        <View style={styles.fontSizeControls}>
          <TouchableOpacity onPress={() => setFontSize(Math.max(12, fontSize - 2))}>
            <MaterialIcons name="remove" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.fontSizeText}>Text Size</Text>
          <TouchableOpacity onPress={() => setFontSize(Math.min(24, fontSize + 2))}>
            <MaterialIcons name="add" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#6200ee" />
        <Text style={styles.loadingText}>Loading book...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <MaterialIcons name="error-outline" size={48} color="#b00020" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchBookDetails}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      {renderContent()}
      {renderControls()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#757575',
  },
  errorText: {
    marginTop: 16,
    fontSize: 16,
    color: '#b00020',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#6200ee',
    borderRadius: 4,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  contentContainer: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  bookContent: {
    color: '#212121',
    lineHeight: 24,
  },
  controlsContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  topControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  backButton: {
    padding: 8,
  },
  settingsButton: {
    padding: 8,
  },
  pageIndicator: {
    color: '#fff',
    fontSize: 16,
  },
  bottomControls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  navButton: {
    padding: 8,
  },
  disabledButton: {
    opacity: 0.5,
  },
  progressContainer: {
    flex: 1,
    marginHorizontal: 16,
    alignItems: 'center',
  },
  progressSlider: {
    width: '100%',
  },
  progressText: {
    color: '#fff',
    fontSize: 12,
    marginTop: 4,
  },
  fontSizeControls: {
    position: 'absolute',
    right: 16,
    top: '50%',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 20,
    padding: 8,
    alignItems: 'center',
  },
  fontSizeText: {
    color: '#fff',
    fontSize: 12,
    marginVertical: 8,
  },
});