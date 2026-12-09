const LESSONS=[
{id:'nhap-xuat',t:'Nhập xuất và biến',body:`<h4>Chương trình đầu tiên</h4>
<p>Mọi chương trình C++ bắt đầu từ hàm <code>main</code>. Dùng <code>cin</code> để đọc dữ liệu và <code>cout</code> để in kết quả.</p>
<pre>#include &lt;iostream&gt;
using namespace std;
int main(){
  int a, b;
  cin &gt;&gt; a &gt;&gt; b;
  cout &lt;&lt; a + b &lt;&lt; endl;
}</pre>
<h4>Các kiểu dữ liệu thường dùng</h4>
<p><code>int</code>: số nguyên đến khoảng 2,1·10<sup>9</sup>. <code>long long</code>: đến khoảng 9,2·10<sup>18</sup>. <code>double</code>: số thực. <code>char</code>: một ký tự. <code>string</code>: xâu. <code>bool</code>: đúng/sai.</p>
<p>Phép chia hai số nguyên cho kết quả nguyên (7 / 2 = 3), phần dư lấy bằng <code>%</code> (7 % 2 = 1).</p>`,
mcq:[['Câu lệnh nào đọc số nguyên x từ bàn phím?',['cin >> x;','cout >> x;','cin << x;','input(x);'],0,'cin đi với toán tử >>.'],
['Kiểu dữ liệu nào phù hợp để lưu số nguyên 5·10^10?',['int','long long','short','char'],1,'int chỉ tới khoảng 2,1·10^9, long long đủ lớn.'],
['Với int a = 7, b = 2; biểu thức a / b có giá trị?',['3.5','3','4','2'],1,'Chia hai số nguyên cho kết quả nguyên, phần thập phân bị bỏ.']],
code:{t:'Tổng hai số',q:'Đọc hai số nguyên a, b và in ra tổng a + b. Chú ý a, b có thể lên tới 10^9.',fmt:'Input: một dòng chứa a và b. Output: a + b.',tests:[{i:'1 2',o:'3'},{i:'-5 5',o:'0'},{i:'1000000000 1000000000',o:'2000000000'},{i:'0 0',o:'0'}]}},
{id:'dieu-kien',t:'Câu lệnh điều kiện',body:`<h4>if / else</h4>
<p>Chương trình rẽ nhánh theo điều kiện. Điều kiện nằm trong ngoặc tròn, thân lệnh nằm trong ngoặc nhọn.</p>
<pre>int x;
cin &gt;&gt; x;
if (x &gt; 0) cout &lt;&lt; "duong";
else if (x &lt; 0) cout &lt;&lt; "am";
else cout &lt;&lt; "khong";</pre>
<h4>Toán tử so sánh và logic</h4>
<p>So sánh: <code>== != &lt; &gt; &lt;= &gt;=</code>. Logic: <code>&amp;&amp;</code> (và), <code>||</code> (hoặc), <code>!</code> (phủ định). Số chẵn thoả <code>x % 2 == 0</code>.</p>`,
mcq:[['Điều kiện x % 2 == 0 kiểm tra điều gì?',['x lẻ','x chẵn','x chia hết cho 3','x dương'],1,'Chia 2 dư 0 nghĩa là x chẵn.'],
['Toán tử "và" logic trong C++ là?',['&','&&','||','!'],1,'&& là và, || là hoặc, ! là phủ định.'],
['int x = 5; if (x > 3) cout << "A"; else cout << "B"; in ra gì?',['A','B','AB','Lỗi biên dịch'],0,'5 > 3 đúng nên chạy nhánh if.']],
code:{t:'Chẵn hay lẻ',q:'Đọc số nguyên n. In "chan" nếu n chẵn, ngược lại in "le".',fmt:'Input: một số nguyên n (có thể âm). Output: chan hoặc le.',tests:[{i:'4',o:'chan'},{i:'7',o:'le'},{i:'0',o:'chan'},{i:'-3',o:'le'}]}},
{id:'vong-lap',t:'Vòng lặp',body:`<h4>for và while</h4>
<p><code>for</code> dùng khi biết trước số lần lặp, <code>while</code> dùng khi lặp đến khi điều kiện sai, <code>do...while</code> luôn chạy thân ít nhất một lần.</p>
<pre>long long s = 0;
for (int i = 1; i &lt;= 5; i++) {
  s += i;
}
cout &lt;&lt; s;   // 15</pre>
<h4>Lưu ý</h4>
<p>Tổng có thể vượt giới hạn của <code>int</code>, hãy dùng <code>long long</code> khi cần. Dùng <code>break</code> để thoát vòng lặp, <code>continue</code> để bỏ qua lượt hiện tại.</p>`,
mcq:[['for (int i = 0; i < 5; i++) lặp bao nhiêu lần?',['4','5','6','Vô hạn'],1,'i nhận các giá trị 0, 1, 2, 3, 4.'],
['Vòng lặp nào luôn chạy thân ít nhất một lần?',['for','while','do...while','range-for'],2,'do...while kiểm tra điều kiện sau khi chạy thân.'],
['int s = 0; for (int i = 1; i <= 4; i++) s += i; cout << s; in ra?',['4','10','24','6'],1,'1 + 2 + 3 + 4 = 10.']],
code:{t:'Tổng từ 1 đến n',q:'Đọc số nguyên dương n và in ra tổng 1 + 2 + ... + n.',fmt:'Input: một số n (1 ≤ n ≤ 10^5). Output: tổng.',tests:[{i:'5',o:'15'},{i:'1',o:'1'},{i:'100',o:'5050'},{i:'100000',o:'5000050000'}]}},
{id:'mang',t:'Mảng',body:`<h4>Khai báo và duyệt mảng</h4>
<p>Mảng lưu nhiều phần tử cùng kiểu, chỉ số bắt đầu từ 0.</p>
<pre>int n;
cin &gt;&gt; n;
int a[100];
for (int i = 0; i &lt; n; i++) cin &gt;&gt; a[i];
int mx = a[0];
for (int i = 1; i &lt; n; i++)
  if (a[i] &gt; mx) mx = a[i];
cout &lt;&lt; mx;</pre>
<h4>Cẩn thận</h4>
<p>Truy cập ngoài phạm vi mảng (ví dụ <code>a[100]</code> khi mảng có 100 phần tử) là hành vi không xác định, thường gây lỗi runtime.</p>`,
mcq:[['Mảng int a[5] có các chỉ số hợp lệ là?',['1..5','0..4','0..5','1..4'],1,'Chỉ số bắt đầu từ 0 nên hợp lệ là 0..4.'],
['Cách khai báo mảng 100 số nguyên?',['int a(100);','int a[100];','array a = 100;','int[100] a;'],1,'Cú pháp: kiểu tên[kích thước];'],
['Truy cập a[10] khi mảng chỉ có 5 phần tử gây ra?',['Luôn báo lỗi biên dịch','Hành vi không xác định, có thể crash','Mảng tự mở rộng','Luôn trả về 0'],1,'C++ không kiểm tra biên mảng.']],
code:{t:'Giá trị lớn nhất',q:'Đọc n rồi n số nguyên, in ra giá trị lớn nhất.',fmt:'Dòng 1: n (1 ≤ n ≤ 100). Dòng 2: n số nguyên. Output: số lớn nhất.',tests:[{i:'3\n1 5 2',o:'5'},{i:'1\n-7',o:'-7'},{i:'4\n-3 -1 -8 -2',o:'-1'},{i:'5\n2 2 2 2 2',o:'2'}]}},
{id:'ham',t:'Hàm',body:`<h4>Định nghĩa và gọi hàm</h4>
<p>Hàm giúp tách chương trình thành các phần nhỏ, dùng <code>return</code> để trả về giá trị.</p>
<pre>long long giaithua(int n) {
  long long r = 1;
  for (int i = 2; i &lt;= n; i++) r *= i;
  return r;
}</pre>
<h4>Tham trị và tham chiếu</h4>
<p>Mặc định tham số được truyền theo giá trị (bản sao), thay đổi trong hàm không ảnh hưởng biến gốc. Thêm <code>&amp;</code> để truyền tham chiếu:</p>
<pre>void tang(int &amp;a) { a++; }</pre>`,
mcq:[['void f(int &a){ a++; } rồi gọi f(x) với x = 1. Sau đó x bằng?',['1','2','Lỗi','0'],1,'Tham chiếu nên f thay đổi trực tiếp x.'],
['Hàm nhận tham số theo giá trị có làm thay đổi biến gốc không?',['Có','Không','Chỉ với int','Chỉ với mảng'],1,'Hàm chỉ làm việc trên bản sao.'],
['Từ khoá nào trả giá trị về từ hàm?',['give','return','out','yield'],1,'return kết thúc hàm và trả giá trị.']],
code:{t:'Giai thừa',q:'Viết hàm tính n! và in kết quả với n cho trước.',fmt:'Input: một số n (0 ≤ n ≤ 20). Output: n!.',tests:[{i:'0',o:'1'},{i:'5',o:'120'},{i:'10',o:'3628800'},{i:'20',o:'2432902008176640000'}]}},
{id:'string-vector',t:'Xâu ký tự và vector',body:`<h4>string</h4>
<p><code>string</code> lưu xâu ký tự. <code>s.size()</code> là độ dài, <code>s[i]</code> là ký tự thứ i (từ 0). Có thể đảo xâu bằng <code>reverse</code>.</p>
<pre>#include &lt;bits/stdc++.h&gt;
using namespace std;
int main(){
  string s;
  cin &gt;&gt; s;
  reverse(s.begin(), s.end());
  cout &lt;&lt; s;
}</pre>
<h4>vector</h4>
<p><code>vector&lt;int&gt; v;</code> là mảng tự co giãn. <code>v.push_back(x)</code> thêm vào cuối, <code>v.size()</code> là số phần tử, <code>sort(v.begin(), v.end())</code> để sắp xếp.</p>`,
mcq:[['s.size() với s là string trả về?',['Độ dài xâu','Địa chỉ của s','Ký tự đầu tiên','Luôn là 0'],0,'size() cho số ký tự của xâu.'],
['Thêm phần tử x vào cuối vector v bằng?',['v.add(x)','v.push_back(x)','v.append(x)','v.insert(x)'],1,'push_back thêm vào cuối vector.'],
['string s = "abc"; cout << s[1]; in ra?',['a','b','c','abc'],1,'Chỉ số bắt đầu từ 0 nên s[1] là b.']],
code:{t:'Đảo xâu',q:'Đọc một xâu không chứa dấu cách và in ra xâu đảo ngược.',fmt:'Input: một xâu gồm chữ cái thường (độ dài ≤ 100). Output: xâu đảo ngược.',tests:[{i:'abc',o:'cba'},{i:'a',o:'a'},{i:'racecar',o:'racecar'},{i:'hello',o:'olleh'}]}},
{id:'cstring',t:'Chuỗi C-string',body:`<h4>Khái niệm chuỗi C-string</h4>
<p>Trong C++, <code>char</code> chỉ chứa một ký tự. Để lưu chuỗi (nhiều ký tự), ta dùng mảng 1 chiều các ký tự kết thúc bằng ký tự <code>'\\0'</code> (null).</p>
<p>Độ dài chuỗi = kích thước mảng - 1 (trừ ký tự kết thúc).</p>
<pre>char Hoten[30];  // Độ dài tối đa 29 ký tự + '\\0'
char NgaySinh[9]; // Độ dài tối đa 8 ký tự + '\\0'
char *sName;     // Con trỏ chuỗi (sẽ học ở chương con trỏ)</pre>
<h4>Khai báo và khởi tạo</h4>
<pre>char s[10] = {'N','M','L','T',' ','1','\\0'};
char s[10] = "NMLT 1";       // Tự động thêm '\\0'
char s[] = "NMLT 1";         // Tự xác định độ dài</pre>
<h4>Nhập xuất chuỗi</h4>
<ul>
<li><code>cin >> s</code>: không nhận khoảng trắng</li>
<li><code>cin.getline(s, 100)</code>: đọc cả khoảng trắng, loại bỏ <code>\\n</code></li>
<li><code>cin.get(s, 100)</code>: đọc cả khoảng trắng, giữ <code>\\n</code> trên stream</li>
<li><code>fgets(s, 100, stdin)</code>: đọc cả khoảng trắng, giữ <code>\\n</code> trong chuỗi</li>
<li>Xuất: <code>cout << s</code>, <code>puts(s)</code>, <code>printf("%s", s)</code></li>
</ul>
<h4>Phép gán chuỗi</h4>
<p><b>Đúng:</b> <code>strcpy(s, "hello");</code>, <code>s[0]='h'; s[1]='e'; ...</code>, <code>char *p = "hello";</code></p>
<p><b>Sai:</b> <code>s = "hello";</code>, <code>s = {'h','e','l','l','o'}; // chỉ khi khai báo</code></p>
<h4>Các hàm thư viện &lt;string.h&gt;</h4>
<ul>
<li><code>strlen(s)</code>: độ dài chuỗi (không tính <code>\\0</code>)</li>
<li><code>strcpy(dest, src)</code>: sao chép chuỗi</li>
<li><code>strcat(dest, src)</code>: nối chuỗi src vào dest</li>
<li><code>strcmp(s1, s2)</code>: so sánh có phân biệt hoa thường</li>
<li><code>stricmp(s1, s2)</code>: so sánh không phân biệt hoa thường</li>
<li><code>strlwr(s)</code>, <code>strupr(s)</code>: chuyển thường/hoa</li>
<li><code>strrev(s)</code>: đảo chuỗi</li>
<li><code>strstr(s1, s2)</code>: tìm s2 trong s1</li>
<li><code>strchr(s, c)</code>: tìm ký tự c trong s</li>
</ul>`,
mcq:[['Chuỗi C-string kết thúc bằng ký tự nào?',['\\0','\\n',' ','EOF'],0,'Ký tự null (\\0) đánh dấu kết thúc chuỗi.'],
['Hàm nào đọc chuỗi CÓ khoảng trắng từ bàn phím?',['cin >> s','cin.getline(s, 100)','scanf("%s", s)','gets(s)'],1,'cin.getline đọc cả khoảng trắng.'],
['Kết quả strcmp("ABC", "abc") là?',['0','< 0','> 0','Lỗi'],1,'strcmp phân biệt hoa thường, "ABC" < "abc" về mã ASCII.']],
code:{t:'Đếm ký tự',q:'Đọc một chuỗi (có thể chứa khoảng trắng) và một ký tự c. In ra số lần c xuất hiện trong chuỗi.',fmt:'Dòng 1: chuỗi (độ dài ≤ 1000). Dòng 2: ký tự c. Output: số lần xuất hiện.',tests:[{i:'hello world\nl',o:'3'},{i:'aaaaa\na',o:'5'},{i:'abcdef\ng',o:'0'},{i:'Test String\nt',o:'2'}]}},
{id:'con-tro',t:'Con trỏ cơ bản',body:`<h4>Khái niệm con trỏ</h4>
<p><b>Con trỏ</b> là biến lưu trữ địa chỉ của một ô nhớ. Biến con trỏ "trỏ tới" biến mà địa chỉ nó chứa.</p>
<pre>int a = 10;
int *ptr = &amp;a;  // ptr lưu địa chỉ của a
cout &lt;&lt; *ptr;    // 10 (giá trị tại địa chỉ ptr trỏ tới)</pre>
<h4>Khai báo và khởi tạo</h4>
<pre>int *ptr;           // Khai báo
int *ptr = &amp;a;      // Khởi tạo với địa chỉ biến a
int *ptr = nullptr; // C++11: con trỏ null (an toàn hơn NULL)</pre>
<h4>Các phép toán trên con trỏ</h4>
<ul>
<li><code>&amp;x</code>: lấy địa chỉ của x</li>
<li><code>*ptr</code>: lấy giá trị tại địa chỉ ptr trỏ tới (dereference)</li>
<li><code>ptr + n</code>: địa chỉ cách n phần tử (kích thước sizeof(type))</li>
<li><code>ptr - n</code>: địa chỉ lùi n phần tử</li>
<li><code>ptr1 - ptr2</code>: khoảng cách (số phần tử) giữa hai con trỏ cùng mảng</li>
<li><code>++ptr, --ptr, ptr++, ptr--</code>: di chuyển con trỏ</li>
</ul>
<h4>Con trỏ và mảng</h4>
<p>Tên mảng <code>arr</code> là hằng con trỏ trỏ đến phần tử đầu (<code>arr == &amp;arr[0]</code>).</p>
<pre>int arr[6] = {5,6,9,4,1,2};
int *p = arr;        // p trỏ đến arr[0]
arr[i] == *(arr+i) == p[i] == *(p+i)
&amp;arr[i] == arr+i == &amp;p[i] == p+i</pre>
<h4>Con trỏ void</h4>
<p><code>void*</code> chứa địa chỉ mọi kiểu, phải ép kiểu khi dereference: <code>*(int*)p</code>.</p>
<h4>const và con trỏ (3 trường hợp)</h4>
<pre>const int *p1 = &amp;x;    // 1. con trỏ tới const int (đổi được p1, không đổi *p1)
int * const p2 = &amp;x;   // 2. const con trỏ tới int (không đổi p2, đổi được *p2)
const int * const p3 = &amp;x; // 3. const con trỏ tới const int (cả hai đều không đổi)</pre>
<h4>Cấp phát động</h4>
<pre>int *p = new int;        // Cấp phát 1 int
int *arr = new int[n];   // Cấp phát mảng n int
delete p;                // Giải phóng 1 phần tử
delete[] arr;            // Giải phóng mảng</pre>
<h4>Con trỏ và hàm</h4>
<p>Truyền con trỏ cho hàm để thay đổi giá trị biến gốc hoặc truyền mảng/cấu trúc lớn.</p>`,
mcq:[['Toán tử nào lấy giá trị tại địa chỉ con trỏ trỏ tới?',['&','*','->','.'],1,'* là dereference operator.'],
['Kích thước của con trỏ int* trên hệ 64-bit thường là?',['4 bytes','8 bytes','2 bytes','Tùy biến'],1,'Con trỏ lưu địa chỉ, trên 64-bit là 8 bytes.'],
['Đoạn code nào gây lỗi?',['int *p = new int; delete p;','int *p = new int[5]; delete[] p;','int *p = new int[5]; delete p;','int *p = nullptr;'],2,'Cấp phát mảng phải dùng delete[].']],
code:{t:'Đảo mảng bằng con trỏ',q:'Đọc n và n số nguyên vào mảng. Dùng con trỏ (không dùng chỉ số mảng a[i]) để đảo ngược mảng và in ra.',fmt:'Dòng 1: n (1 ≤ n ≤ 100). Dòng 2: n số nguyên. Output: mảng sau khi đảo, cách nhau bởi dấu cách.',tests:[{i:'5\n1 2 3 4 5',o:'5 4 3 2 1'},{i:'3\n10 20 30',o:'30 20 10'},{i:'1\n42',o:'42'},{i:'4\n-1 -2 -3 -4',o:'-4 -3 -2 -1'}]}},
{id:'struct',t:'Cấu trúc (Struct)',body:`<h4>Đặt vấn đề</h4>
<p>Khi cần lưu thông tin phức tạp (ví dụ: sinh viên có MSSV, họ tên, điểm...), dùng nhiều biến riêng lẻ rất khó quản lý. <b>Struct</b> gom nhóm các biến liên quan thành một kiểu dữ liệu mới.</p>
<h4>Khai báo và khởi tạo (4 cú pháp)</h4>
<pre>// Cú pháp 1
struct Point { float x, y; };
Point A, B;

// Cú pháp 2: typedef
typedef struct { float x, y; } Point;
Point A, B;

// Cú pháp 3: Khởi tạo ngay
struct Point { float x, y; } A = {20.5, 10}, B;

// Cú pháp 4: Không tên struct (chỉ dùng 1 lần)
struct { float x, y; } A = {20.5, 10}, B;</pre>
<h4>Kích thước struct và padding</h4>
<p>Kích thước struct phụ thuộc thứ tự khai báo do <b>căn chỉnh bộ nhớ</b> (alignment).</p>
<pre>struct A { double a; int b; int c; };  // sizeof = 16
struct B { int a; double b; int c; };  // sizeof = 24 (có padding)
struct C { int a; int b; double c; };  // sizeof = 16</pre>
<p>Dùng <code>#pragma pack(n)</code> để điều chỉnh biên (n = 1,2,4,8,16).</p>
<h4>Truy xuất thành phần</h4>
<ul>
<li>Biến struct: <code>A.x</code>, <code>A.y</code> (toán tử <b>.</b>)</li>
<li>Con trỏ struct: <code>p->x</code>, <code>p->y</code> (toán tử <b>-></b>), tương đương <code>(*p).x</code></li>
</ul>
<h4>Phép gán struct</h4>
<pre>B = A;           // Gán toàn bộ (shallow copy)
B.x = A.x * 2;   // Gán từng thành phần</pre>
<p><b>Lưu ý:</b> Nếu struct chứa con trỏ, gán toàn bộ chỉ copy địa chỉ (shallow copy), cần deep copy thủ công.</p>
<h4>Các loại struct đặc biệt</h4>
<ul>
<li><b>Mảng struct:</b> <code>Point arr[10]</code></li>
<li><b>Struct phức hợp:</b> struct chứa struct khác (<code>Rectangle { Point topLeft, bottomRight; }</code>)</li>
<li><b>Struct tự trỏ:</b> struct chứa con trỏ trỏ đến kiểu của chính nó (<code>NODE { int val; NODE *next; }</code> - cơ sở của linked list)</li>
</ul>
<h4>Union</h4>
<p>Các thành phần <b>chung địa chỉ</b>, kích thước = kích thước thành phần lớn nhất. Chỉ dùng được một thành phần tại một thời điểm.</p>
<h4>Truyền struct cho hàm</h4>
<pre>void Nhap(Point &amp;p);       // Tham chiếu
void Xuat(const Point &amp;p); // Const tham chiếu (đọc)
Point *NhapConTro();       // Trả về con trỏ (cấp phát động)</pre>`,
mcq:[['Kích thước struct { int a; double b; int c; } trên hệ mặc định (alignment 8) là?',['16','24','32','12'],1,'double cần alignment 8, int a (4) + padding (4) + double b (8) + int c (4) + padding (4) = 24.'],
['Toán tử nào dùng để truy xuất thành phần qua con trỏ struct?',['.','->','*','&'],1,'p->x tương đương (*p).x.'],
['Union khác struct ở điểm nào?',['Không có tên','Các thành phần chung địa chỉ','Không thể gán','Chỉ chứa int'],1,'Union: tất cả thành phần share cùng một vùng nhớ.']],
code:{t:'Quản lý sinh viên',q:'Khai báo struct SinhVien { char ma[10], ten[50]; float diem; }. Nhập n sinh viên, in ra sinh viên có điểm cao nhất. Nếu bằng nhau, in cái nhập sau cùng.',fmt:'Dòng 1: n (1 ≤ n ≤ 100). Tiếp theo n dòng: mã tên điểm. Output: mã và tên SV điểm cao nhất.',tests:[{i:'3\nSV01 An 8.5\nSV02 Binh 9.0\nSV03 Cuong 9.0',o:'SV03 Cuong'},{i:'2\nA01 Nam 7.5\nA02 Nu 8.0',o:'A02 Nu'},{i:'1\nB01 Single 10',o:'B01 Single'},{i:'4\nX1 A 5\nX2 B 5\nX3 C 5\nX4 D 5',o:'X4 D'}]}}
];
