// Create AngularJS module
var healthInsightsApp = angular.module('healthInsightsApp', []);

// Create controller
healthInsightsApp.controller('healthInsightsController', function($scope) {
    // Food categories data
    $scope.foodCategories = [
        {
            name: "Protein-Rich Foods",
            icon: "fa-drumstick-bite",
            foods: [
                { name: "Salmon", benefits: "Rich in omega-3 fatty acids and high-quality protein" },
                { name: "Chicken Breast", benefits: "Lean protein source, low in fat" },
                { name: "Greek Yogurt", benefits: "High in protein and probiotics" },
                { name: "Eggs", benefits: "Complete protein with essential amino acids" }
            ]
        },
        {
            name: "Healthy Carbohydrates",
            icon: "fa-bread-slice",
            foods: [
                { name: "Quinoa", benefits: "Complete protein and fiber-rich grain" },
                { name: "Sweet Potatoes", benefits: "Rich in vitamin A and fiber" },
                { name: "Brown Rice", benefits: "Whole grain with fiber and minerals" },
                { name: "Oatmeal", benefits: "Soluble fiber for heart health" }
            ]
        },
        {
            name: "Essential Fats",
            icon: "fa-seedling",
            foods: [
                { name: "Avocado", benefits: "Healthy monounsaturated fats" },
                { name: "Almonds", benefits: "Vitamin E and healthy fats" },
                { name: "Olive Oil", benefits: "Heart-healthy monounsaturated fats" },
                { name: "Chia Seeds", benefits: "Omega-3 fatty acids and fiber" }
            ]
        },
        {
            name: "Fruits & Vegetables",
            icon: "fa-apple-alt",
            foods: [
                { name: "Spinach", benefits: "Iron and vitamin K" },
                { name: "Blueberries", benefits: "Antioxidants and vitamin C" },
                { name: "Broccoli", benefits: "Vitamin C and fiber" },
                { name: "Carrots", benefits: "Vitamin A and beta-carotene" }
            ]
        }
    ];

    // Vitamins and minerals data with daily, weekly, and monthly needs
    $scope.vitamins = [
        {
            name: "Vitamin D",
            type: "Fat-Soluble Vitamin",
            benefits: "Essential for bone health, immune function, and calcium absorption",
            sources: [
                "Sunlight exposure",
                "Fatty fish (salmon, tuna)",
                "Fortified dairy products",
                "Egg yolks"
            ],
            dailyValue: "600-800 IU",
            weeklyValue: "4200-5600 IU",
            monthlyValue: "18000-24000 IU",
            frequency: "Daily"
        },
        {
            name: "Vitamin C",
            type: "Water-Soluble Vitamin",
            benefits: "Antioxidant, immune support, and collagen production",
            sources: [
                "Citrus fruits",
                "Bell peppers",
                "Strawberries",
                "Broccoli"
            ],
            dailyValue: "75-90 mg",
            weeklyValue: "525-630 mg",
            monthlyValue: "2250-2700 mg",
            frequency: "Daily"
        },
        {
            name: "Iron",
            type: "Mineral",
            benefits: "Essential for oxygen transport and energy production",
            sources: [
                "Red meat",
                "Spinach",
                "Legumes",
                "Fortified cereals"
            ],
            dailyValue: "8-18 mg",
            weeklyValue: "56-126 mg",
            monthlyValue: "240-540 mg",
            frequency: "Daily"
        },
        {
            name: "Calcium",
            type: "Mineral",
            benefits: "Bone health, muscle function, and nerve transmission",
            sources: [
                "Dairy products",
                "Leafy greens",
                "Fortified plant milk",
                "Sardines"
            ],
            dailyValue: "1000-1300 mg",
            weeklyValue: "7000-9100 mg",
            monthlyValue: "30000-39000 mg",
            frequency: "Daily"
        },
        {
            name: "Vitamin B12",
            type: "Water-Soluble Vitamin",
            benefits: "Energy production and nerve function",
            sources: [
                "Animal products",
                "Fortified cereals",
                "Nutritional yeast",
                "Supplements"
            ],
            dailyValue: "2.4 mcg",
            weeklyValue: "16.8 mcg",
            monthlyValue: "72 mcg",
            frequency: "Daily"
        },
        {
            name: "Magnesium",
            type: "Mineral",
            benefits: "Muscle and nerve function, energy production",
            sources: [
                "Nuts and seeds",
                "Whole grains",
                "Dark chocolate",
                "Leafy greens"
            ],
            dailyValue: "310-420 mg",
            weeklyValue: "2170-2940 mg",
            monthlyValue: "9300-12600 mg",
            frequency: "Daily"
        }
    ];

    // Search and sort functionality
    $scope.searchQuery = '';
    $scope.sortBy = 'name'; // default sort by nutrient name
    $scope.sortReverse = false;
    $scope.timeFrame = 'daily'; // default time frame

    // Filter function for vitamins
    $scope.filterVitamins = function(vitamin) {
        if (!$scope.searchQuery) return true;
        
        var query = $scope.searchQuery.toLowerCase();
        return (
            vitamin.name.toLowerCase().includes(query) ||
            vitamin.type.toLowerCase().includes(query) ||
            vitamin.benefits.toLowerCase().includes(query) ||
            vitamin.dailyValue.toLowerCase().includes(query) ||
            vitamin.sources.some(source => source.toLowerCase().includes(query))
        );
    };

    // Sort function with improved sorting logic
    $scope.sortVitamins = function(sortBy) {
        if ($scope.sortBy === sortBy) {
            $scope.sortReverse = !$scope.sortReverse;
        } else {
            $scope.sortBy = sortBy;
            $scope.sortReverse = false;
        }
    };

    // Get sort icon class with improved visual feedback
    $scope.getSortIcon = function(sortBy) {
        if ($scope.sortBy !== sortBy) return 'fa-sort';
        return $scope.sortReverse ? 'fa-sort-down' : 'fa-sort-up';
    };

    // Clear search
    $scope.clearSearch = function() {
        $scope.searchQuery = '';
    };

    // Get value based on time frame with improved formatting
    $scope.getValueByTimeFrame = function(vitamin) {
        switch($scope.timeFrame) {
            case 'weekly':
                return vitamin.weeklyValue;
            case 'monthly':
                return vitamin.monthlyValue;
            default:
                return vitamin.dailyValue;
        }
    };

    // Change time frame with improved state management
    $scope.changeTimeFrame = function(timeFrame) {
        $scope.timeFrame = timeFrame;
    };
}); 